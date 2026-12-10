export const roomTypes = ["Beds", "Walls", "Curtains", "Seating", "Tables", "Storage", "Lights", "Rugs", "Decor"] as const;
export type RoomType = (typeof roomTypes)[number];
export const shopTypes = ["Food", "Clothes", "Cleaning", "Toys", "Room"] as const;
export const careTypes = ["Food", "Happiness", "Cleanliness"] as const;
export const clothingTypes = ["Tops", "Bottoms", "Dress-Up", "Accessories"] as const;
export type ClothingType = (typeof clothingTypes)[number];

type CareType = (typeof careTypes)[number];
type CareReading = number | { level: number; updatedAt: number };

export type Product = {
  id: string;
  name: string;
  icon: string;
  price: number;
  boost: number;
  category: Exclude<(typeof shopTypes)[number], "Room"> | RoomType;
  color?: string;
  clothingType?: ClothingType;
};

export const bathOptions = [
  { id: "shower", name: "Give a Shower", icon: "🚿", price: 5, boost: 40, category: "Cleaning" },
  { id: "bath", name: "Give a Bath", icon: "🛁", price: 7, boost: 100, category: "Cleaning" },
] as const satisfies readonly Product[];

const entries: [string, string, string, number, Product["category"], (string | undefined)?, ClothingType?][] = [
  ["apple-snack", "Apple", "🍎", 1, "Food"],
  ["banana", "Banana", "🍌", 3, "Food"],
  ["berry-bowl", "Strawberry", "🍓", 3, "Food"],
  ["sandwich", "Sandwich", "🥪", 7, "Food"],
  ["hamburger", "Hamburger", "🍔", 9, "Food"],
  ["pizza", "Pizza Slice", "🍕", 8, "Food"],
  ["pasta", "Tomato Pasta", "🍝", 9, "Food"],
  ["meatballs", "Meatballs", "🍽️", 10, "Food"],
  ["taco", "Crunchy Taco", "🌮", 8, "Food"],
  ["pancakes", "Blueberry Pancakes", "🥞", 10, "Food"],
  ["soap", "Bubble Soap", "🧼", 1, "Cleaning"],
  ["sponge", "Soft Sponge", "🧽", 3, "Cleaning"],
  ["bubble-bath", "Bath Bubbles", "🫧", 5, "Cleaning"],
  ["star-t-shirt", "Star T-Shirt", "👕", 10, "Clothes", undefined, "Tops"],
  ["purple-hoodie", "Purple Hoodie", "🧥", 18, "Clothes", undefined, "Tops"],
  ["varsity-jacket", "Varsity Jacket", "🧥", 28, "Clothes", undefined, "Tops"],
  ["teal-shorts", "Teal Shorts", "🩳", 10, "Clothes", undefined, "Bottoms"],
  ["blue-jeans", "Blue Jeans", "👖", 16, "Clothes", undefined, "Bottoms"],
  ["pink-skirt", "Pink Skirt", "👗", 18, "Clothes", undefined, "Bottoms"],
  ["pirate-outfit", "Pirate Outfit", "🏴‍☠️", 30, "Clothes", undefined, "Dress-Up"],
  ["astronaut-suit", "Astronaut Suit", "🧑‍🚀", 45, "Clothes", undefined, "Dress-Up"],
  ["scarf", "Cozy Scarf", "🧣", 12, "Clothes", undefined, "Accessories"],
  ["cap", "Adventure Cap", "🧢", 18, "Clothes", undefined, "Accessories"],
  ["crown", "Golden Crown", "👑", 35, "Clothes", undefined, "Accessories"],
  ["rainbow-sunglasses", "Rainbow Sunglasses", "🕶️", 14, "Clothes", undefined, "Accessories"],
  ["ball", "Beach Ball", "🏀", 8, "Toys"],
  ["teddy", "Teddy Bear", "🧸", 15, "Toys"],
  ["kite", "Rainbow Kite", "🪁", 24, "Toys"],
  ["train", "Toy Train", "🚂", 40, "Toys"],
  ["cozy-bed", "Cozy Bed", "🛏️", 20, "Beds", "#9e5d38"],
  ["star-bed", "Star Bed", "🌟", 50, "Beds", "#7954c5"],
  ["canopy-bed", "Canopy Bed", "🎀", 90, "Beds", "#c84c8e"],
  ["cream", "Starter Cream", "", 0, "Walls", "#ffedca"],
  ["sky", "Sky Blue Paint", "", 10, "Walls", "#b9e8fc"],
  ["mint", "Mint Paint", "", 10, "Walls", "#bdecd0"],
  ["rose", "Rosy Pink Paint", "", 12, "Walls", "#fad0e5"],
  ["unicorn", "Unicorn Wallpaper", "🦄", 35, "Walls", "#e7d0fb"],
  ["woodland", "Woodland Animals", "🦊", 45, "Walls", "#dbefcb"],
  ["ocean", "Ocean Wallpaper", "🐠", 45, "Walls", "#c3eff6"],
  ["rose-curtains", "Rose Curtains", "", 12, "Curtains", "#db76ad"],
  ["sky-curtains", "Sky Blue Curtains", "", 20, "Curtains", "#48a7db"],
  ["velvet-curtains", "Plum Velvet Curtains", "", 35, "Curtains", "#8750ad"],
  ["cushion", "Mint Floor Cushion", "☁️", 8, "Seating", "#59b99b"],
  ["armchair", "Berry Armchair", "🪑", 25, "Seating", "#d967a5"],
  ["cloud-sofa", "Cloud Sofa", "☁️", 55, "Seating", "#6bacdf"],
  ["stool", "Wooden Side Table", "🪵", 8, "Tables", "#a3633b"],
  ["tea-table", "Tea Table", "🫖", 22, "Tables", "#a16bd2"],
  ["desk", "Art Desk", "🎨", 45, "Tables", "#419899"],
  ["basket", "Toy Basket", "🧺", 10, "Storage", "#b6844e"],
  ["bookshelf", "Rainbow Bookshelf", "📚", 30, "Storage", "#9164bf"],
  ["wardrobe", "Moon Wardrobe", "🌙", 55, "Storage", "#637bc8"],
  ["candle", "Glow Light", "🕯️", 8, "Lights"],
  ["star-lamp", "Star Lamp", "🌟", 20, "Lights"],
  ["moon-light", "Moon Light", "🌙", 38, "Lights"],
  ["round-rug", "Round Rug", "●", 8, "Rugs", "#72c9ad"],
  ["star-rug", "Star Rug", "⭐", 22, "Rugs", "#ad79e0"],
  ["rainbow-rug", "Rainbow Rug", "🌈", 40, "Rugs", "#f398bc"],
  ["plant", "Potted Plant", "🪴", 10, "Decor"],
  ["picture", "Butterfly Picture", "🦋", 20, "Decor"],
  ["aquarium", "Mini Aquarium", "🐠", 45, "Decor"],
];

export const products: Product[] = entries.map(([id, name, icon, price, category, color, clothingType]) => ({
  id, name, icon, price,
  boost: category === "Food" ? price === 1 ? 10 : price <= 3 ? 20 : 35
    : category === "Cleaning" ? id === "soap" ? 15 : id === "sponge" ? 25 : 40
    : price,
  category, ...(color === undefined ? {} : { color }),
  ...(clothingType === undefined ? {} : { clothingType }),
}));

export function starShopProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id) ?? bathOptions.find((option) => option.id === id);
}

const dayMs = 86_400_000;

export function careLevel(reading: CareReading | undefined, now: number, startedAt = now) {
  if (typeof reading === "number") {
    return Math.max(0, 100 - Math.floor(Math.max(0, now - reading) / 864_000));
  }
  const elapsedDays = Math.floor(Math.max(0, now - (reading?.updatedAt ?? startedAt)) / dayMs);
  return Math.max(0, (reading?.level ?? 60) - 15 * elapsedDays);
}

export function careMeterFor(item: Product): CareType {
  if (item.category === "Food") return "Food";
  if (item.category === "Cleaning") return "Cleanliness";
  return "Happiness";
}

export function careGain(item: Product, level: number, owned: boolean) {
  return owned ? 0 : Math.min(100 - level, item.boost);
}
