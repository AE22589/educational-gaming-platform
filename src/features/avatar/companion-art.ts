import type { companions } from "./catalog";

export const companionSprites: Record<(typeof companions)[number]["id"], { src: string; width: number; height: number }> = {
  dragon: { src: "/learning/dragon-progress.webp", width: 640, height: 640 },
  "water-creature": { src: "/water-cave/sleep.webp", width: 512, height: 342 },
  kitten: { src: "/myfriend/kitten-room.webp", width: 1281, height: 1228 },
  unicorn: { src: "/myfriend/unicorn-room.webp", width: 1290, height: 1219 },
  fairy: { src: "/myfriend/fairy-room.webp", width: 1265, height: 1244 },
  fox: { src: "/myfriend/fox-room.webp", width: 1275, height: 1233 },
  dog: { src: "/myfriend/dog-room.webp", width: 1287, height: 1222 },
  dino: { src: "/myfriend/dino-room.webp", width: 1300, height: 1209 },
  griffin: { src: "/myfriend/griffin-room.webp", width: 1288, height: 1221 },
  panda: { src: "/myfriend/panda-room.webp", width: 1288, height: 1221 },
};

export const legacyCompanionImages: Record<string, string> = {
  puppy: "/vocabulary/english/english-2-b1-s00/animals/puppy.webp",
  rabbit: "/vocabulary/english/english-2-b1-s00/animals/rabbit.webp",
  parrot: "/vocabulary/english/english-2-b1-s00/animals/parrot.webp",
  hamster: "/vocabulary/english/english-2-b1-s00/animals/hamster.webp",
};
