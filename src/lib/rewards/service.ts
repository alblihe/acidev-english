import "server-only";

import { SCENE_LEVELS, type SceneLevel } from "@/lib/scenes/content";
import { ZONES, type Zone } from "@/lib/journey/content";
import { buildJourney, loadStopResults } from "@/lib/journey/service";
import { getChestDays } from "@/lib/progress";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { CUPS, CUPS_EN, MEDALS, MEDALS_EN, SPEAKERS, TREASURES, treasureOf } from "./content";

/**
 * Premios (D-050): `medalla:<nivel>:<zona>`, `copa:<nivel>` y `cofre:<día>`. Se
 * guardan al ganarlos, así que no se pierden aunque el mapa crezca.
 */

const LEVELS = Object.keys(SCENE_LEVELS) as SceneLevel[];

type PrizeText = { title: string; text: string; example?: string };

export type Prize = { id: string; kind: "medalla" | "copa" | "cofre"; image: string; en: PrizeText; es: PrizeText };

export type Celebration = {
  /** Como mucho, tres: son de lectura obligatoria. */
  prizes: Prize[];
  /** Los demás, que se ven en la vitrina. */
  more: number;
  speaker: { avatar: number; en: string; es: string };
};

const MAX_PRIZES = 3;

const LEVELS_EN: Record<SceneLevel, string> = { inicial: "starter", a1_a2: "A1–A2", b1: "B1", b2: "B2", c1: "C1" };

function cupPrize(id: string): Prize {
  const level = id.split(":")[1] as SceneLevel;
  return {
    id,
    kind: "copa",
    image: `copa-${level}`,
    en: { title: CUPS_EN[level], text: `You conquered the castle on the ${LEVELS_EN[level]} map!` },
    es: { title: CUPS[level], text: `¡Has conquistado el castillo del mapa «${SCENE_LEVELS[level]}»!` },
  };
}

function medalPrize(id: string): Prize {
  const [, level, zone] = id.split(":") as [string, SceneLevel, Zone["id"]];
  return {
    id,
    kind: "medalla",
    image: `medalla-${zone}`,
    en: {
      title: MEDALS_EN[zone].name,
      text: `You finished every stop in ${MEDALS_EN[zone].place}, on the ${LEVELS_EN[level]} map.`,
    },
    es: {
      title: MEDALS[zone],
      text: `Has superado todas las paradas de la zona, en el mapa «${SCENE_LEVELS[level]}».`,
    },
  };
}

function chestPrize(id: string, number: number): Prize {
  const treasure = treasureOf(number);
  return {
    id,
    kind: "cofre",
    image: `tesoro-${treasure.id}`,
    en: { title: treasure.nameEn, text: treasure.en, example: treasure.example },
    es: { title: treasure.name, text: treasure.es, example: treasure.exampleEs },
  };
}

/** Guarda lo que se haya ganado desde la última vez y lo devuelve para celebrarlo. */
export async function claimRewards(userId: string): Promise<Celebration | null> {
  const [results, days] = await Promise.all([loadStopResults(userId), getChestDays(userId)]);
  const earned = days.map((day) => `cofre:${day}`);
  for (const level of LEVELS) {
    const { zones, conquered } = buildJourney(level, results);
    for (const zone of zones) if (zone.done) earned.push(`medalla:${level}:${zone.id}`);
    if (conquered) earned.push(`copa:${level}`);
  }
  if (!earned.length) return null;

  // Solo vuelven las filas nuevas: dos pestañas no celebran lo mismo.
  const { data, error } = await createAdminClient()
    .from("rewards")
    .upsert(
      earned.map((reward) => ({ user_id: userId, reward })),
      { onConflict: "user_id,reward", ignoreDuplicates: true },
    )
    .select("reward");
  if (error) throw new Error(`No se han podido guardar los premios: ${error.message}`);
  if (!data.length) return null;

  const fresh = data.map(({ reward }) => reward);
  // Primero lo más grande: si hay muchos, los cofres quedan para la vitrina.
  const prizes = [
    ...fresh.filter((id) => id.startsWith("copa:")).map(cupPrize),
    ...fresh.filter((id) => id.startsWith("medalla:")).map(medalPrize),
    ...days.map((day, i) => chestPrize(`cofre:${day}`, i + 1)).filter(({ id }) => fresh.includes(id)),
  ];
  const speaker = SPEAKERS[Math.floor(Math.random() * SPEAKERS.length)];
  const [en, es] = speaker.prize;
  return {
    prizes: prizes.slice(0, MAX_PRIZES),
    more: Math.max(0, prizes.length - MAX_PRIZES),
    speaker: { avatar: speaker.avatar, en, es },
  };
}

/** La vitrina: todo lo que se puede ganar y lo que ya se tiene. Con la sesión: la persona ve lo suyo y el tutor, lo de todos. */
export async function getShowcase(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("rewards").select("reward, earned_on").eq("user_id", userId);
  if (error) throw new Error(`No se han podido leer los premios: ${error.message}`);
  const earned = new Map(data.map(({ reward, earned_on }) => [reward, earned_on]));
  const chests = data.filter(({ reward }) => reward.startsWith("cofre:")).length;
  return {
    levels: LEVELS.map((level) => ({
      level,
      cup: { name: CUPS[level], earnedOn: earned.get(`copa:${level}`) ?? null },
      medals: ZONES[level].map(({ id }) => ({
        zone: id,
        name: MEDALS[id],
        earnedOn: earned.get(`medalla:${level}:${id}`) ?? null,
      })),
    })),
    treasures: TREASURES.map((treasure, i) => ({
      ...treasure,
      count: Math.floor(chests / TREASURES.length) + Number(i < chests % TREASURES.length),
    })),
    chests,
    medals: data.filter(({ reward }) => reward.startsWith("medalla:")).length,
    cups: data.filter(({ reward }) => reward.startsWith("copa:")).length,
  };
}
