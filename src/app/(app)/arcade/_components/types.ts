import type { SoundName } from "./sfx";

export type GameProps = {
  /** Modo tranquilo: más despacio y con más margen. */
  calm: boolean;
  play: (sound: SoundName) => void;
  /** El avatar que acompaña el juego. */
  host: number;
  /** El avatar de quien juega, o null. */
  player: number | null;
  onEnd: (score: number) => void;
};
