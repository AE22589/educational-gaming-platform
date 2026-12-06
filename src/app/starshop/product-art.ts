const atlases = [
  { file: "clothes-atlas", columns: 3, rows: 3, items: [
    "star-t-shirt", "purple-hoodie", "varsity-jacket",
    "teal-shorts", "blue-jeans", "pink-skirt",
    "pirate-outfit", "astronaut-suit", "rainbow-sunglasses",
  ] },
  { file: "food-atlas", columns: 3, rows: 2, items: ["hamburger", "pizza", "pasta", "meatballs", "taco", "pancakes"] },
  { file: "essentials-atlas", columns: 4, rows: 4, items: [
    "banana", "berry-bowl", "sandwich", "scarf",
    "cap", "crown", "ball", "teddy",
    "kite", "train", "soap", "sponge",
    "bubble-bath", "shower", "bath",
  ] },
  { file: "furniture-atlas", columns: 4, rows: 3, items: [
    "star-bed", "canopy-bed", "cushion", "armchair",
    "cloud-sofa", "stool", "tea-table", "desk",
    "basket", "bookshelf", "wardrobe", "candle",
  ] },
  { file: "decor-atlas", columns: 3, rows: 3, items: [
    "star-lamp", "moon-light", "round-rug",
    "star-rug", "rainbow-rug", "picture",
    "aquarium", "unicorn", "woodland",
  ] },
];

export const productSprites = new Map(atlases.flatMap(({ file, columns, rows, items }) => items.map((id, index) => [
  id,
  {
    path: `/shop/${file}.webp`,
    size: `${columns * 100}% ${rows * 100}%`,
    position: `${index % columns * 100 / (columns - 1)}% ${Math.floor(index / columns) * 100 / (rows - 1)}%`,
  },
] as const)));
