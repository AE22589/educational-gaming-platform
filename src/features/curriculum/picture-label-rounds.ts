export type LabelRound = {
  title: string;
  image: string;
  alt: string;
  spots: readonly {
    word: string;
    field: readonly [number, number];
    point?: readonly [number, number];
  }[];
};

const root = "/vocabulary/socialscience/socialscience-2-b3-s01/label-the-picture";

const earthsAmazingPlaces: readonly LabelRound[] = [
  {
    title: "La montaña",
    image: `${root}/mountain.webp`,
    alt: "Monte Fuji visto desde el lago Kawaguchi.",
    spots: [
      { word: "peak", field: [50, 28], point: [50, 46.67] },
      { word: "slope", field: [78, 48], point: [67.22, 57.5] },
      { word: "foot", field: [74, 83], point: [79.72, 70] },
    ],
  },
  {
    title: "Puntos cardinales",
    image: `${root}/compass.webp`,
    alt: "Rosa de los vientos con cuatro puntas.",
    spots: [
      { word: "north", field: [50, 17] },
      { word: "east", field: [83, 50] },
      { word: "south", field: [50, 83] },
      { word: "west", field: [17, 50] },
    ],
  },
  {
    title: "El paisaje",
    image: `${root}/landscape.webp`,
    alt: "Paisaje con montañas, vegetación, agua y campos.",
    spots: [
      { word: "mountain", field: [25, 12], point: [18.3, 17] },
      { word: "cliff", field: [13, 66], point: [17, 56] },
      { word: "valley", field: [47, 36], point: [41, 62] },
      { word: "hill", field: [81, 35], point: [81, 48] },
      { word: "farmland", field: [77, 87], point: [79, 77] },
      { word: "river", field: [36, 90], point: [49, 86] },
    ],
  },
];

export const pictureLabelRounds: Readonly<Record<string, readonly LabelRound[]>> = {
  "socialscience-2-b3-s01": earthsAmazingPlaces,
};
