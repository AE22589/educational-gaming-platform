export const starsPerLevel = 100;
export const levelsPerSection = 10;
export const mapBackground = "/adventuremap/github-level-map.webp";

export const mapSections = [
  { name: "Bosque Encantado", theme: "forest" },
  { name: "Descubrimiento Marino", theme: "ocean" },
  { name: "Jardín de los Descubrimientos", theme: "garden" },
  { name: "Cueva de Cristal", theme: "cave" },
  { name: "Tierra de Dinosaurios", theme: "dino" },
  { name: "Castillo Mágico", theme: "castle" },
  { name: "Aventura Espacial", theme: "space" },
] as const;

export const finalLevel = mapSections.length * levelsPerSection;
