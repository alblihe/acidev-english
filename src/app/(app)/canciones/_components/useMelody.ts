"use client";

import { useEffect, useRef, useState } from "react";

import { claimPlayer } from "@/components/ListenButtons";
import { startClockOnPractice } from "@/lib/practice-clock";
import { timeline, type Song } from "@/lib/songs/content";

const SLOW = 0.7;

/**
 * Toca la melodía con un sonido de 8 bits creado aquí mismo, sin grabaciones ni
 * peticiones, y dice qué palabra toca cantar.
 */
export function useMelody(song: Pick<Song, "lines" | "bpm">) {
  const [now, setNow] = useState<{ line: number; word: number } | null>(null);
  const [notice, setNotice] = useState("");
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => stopRef.current?.(), []);

  function play(slow: boolean) {
    setNotice("");
    let context: AudioContext;
    try {
      context = new AudioContext();
    } catch {
      setNotice("Este navegador no puede tocar la melodía.");
      return;
    }
    const notes = timeline(song.lines);
    const beat = 60 / (song.bpm * (slow ? SLOW : 1));
    const begin = context.currentTime + 0.15;

    // Un filtro quita lo más áspero de la onda cuadrada.
    const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: 2200 });
    const master = new GainNode(context, { gain: 0.16 });
    filter.connect(master).connect(context.destination);
    for (const { pitch, start, beats } of notes) {
      const from = begin + start * beat;
      const to = from + beats * beat * 0.92;
      const tone = new OscillatorNode(context, { type: "square", frequency: 440 * 2 ** ((pitch - 69) / 12) });
      const envelope = new GainNode(context, { gain: 0 });
      envelope.gain.setValueAtTime(0, from);
      envelope.gain.linearRampToValueAtTime(1, from + 0.015);
      envelope.gain.linearRampToValueAtTime(0.55, from + 0.12);
      envelope.gain.setValueAtTime(0.55, Math.max(from + 0.12, to - 0.05));
      envelope.gain.linearRampToValueAtTime(0, to);
      tone.connect(envelope).connect(filter);
      tone.start(from);
      tone.stop(to + 0.02);
    }

    const last = notes[notes.length - 1];
    const end = begin + (last.start + last.beats) * beat;
    let shown = -1;
    const timer = window.setInterval(() => {
      const time = context.currentTime;
      if (time >= end) return finish();
      const index = notes.findLastIndex(({ start }) => begin + start * beat <= time);
      if (index === shown || index === -1) return;
      shown = index;
      setNow({ line: notes[index].line, word: notes[index].word });
    }, 40);
    const finish = () => {
      if (stopRef.current !== finish) return;
      stopRef.current = null;
      window.clearInterval(timer);
      void context.close();
      setNow(null);
    };
    claimPlayer(finish);
    stopRef.current = finish;
    setNow({ line: 0, word: 0 });
    startClockOnPractice();
    // Algunos móviles lo crean en pausa, aunque se haya tocado un botón.
    context.resume().catch(() => {
      finish();
      setNotice("No ha podido sonar: pulsa otra vez.");
    });
  }

  return { now, notice, play, stop: () => stopRef.current?.() };
}
