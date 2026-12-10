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
  { id: "shower", name: "Give a Shower", icon: "🚿", price: 40, boost: 40, category: "Cleaning" },
  { id: "bath", name: "Give a Bath", icon: "🛁", price: 100, boost: 100, category: "Cleaning" },
] as const satisfies readonly Product[];

const entries: [string, string, string, number, Product["category"], (string | undefined)?, ClothingType?][] = [
  ["apple-snack", "Apple", "🍎", 10, "Food"],
  ["banana", "Banana", "🍌", 20, "Food"],
  ["berry-bowl", "Strawberry", "🍓", 20, "Food"],
  ["sandwich", "Sandwich", "🥪", 35, "Food"],
  ["hamburger", "Hamburger", "🍔", 35, "Food"],
  ["pizza", "Pizza Slice", "🍕", 35, "Food"],
  ["pasta", "Tomato Pasta", "🍝", 35, "Food"],
  ["meatballs", "Meatballs", "🍽️", 35, "Food"],
  ["taco", "Crunchy Taco", "🌮", 35, "Food"],
  ["pancakes", "Blueberry Pancakes", "🥞", 35, "Food"],
  ["paella", "Paella", "🥘", 35, "Food"],
  ["spanish-tortilla", "Tortilla de Patatas", "🍳", 35, "Food"],
  ["broccoli", "Broccoli", "🥦", 15, "Food"],
  ["grilled-fish", "Grilled Fish", "🐟", 30, "Food"],
  ["strawberry-cake", "Strawberry Cake", "🍰", 20, "Food"],
  ["gazpacho", "Gazpacho", "🍅", 20, "Food"],
  ["soap", "Bubble Soap", "🧼", 15, "Cleaning"],
  ["sponge", "Soft Sponge", "🧽", 25, "Cleaning"],
  ["bubble-bath", "Bath Bubbles", "🫧", 40, "Cleaning"],
  ["wide-tooth-comb", "Wide-Tooth Comb", "💈", 8, "Cleaning"],
  ["shampoo", "Shampoo", "🧴", 18, "Cleaning"],
  ["conditioner", "Conditioner", "🧴", 16, "Cleaning"],
  ["wooden-hairbrush", "Wooden Hairbrush", "🪮", 10, "Cleaning"],
  ["toothbrush", "Toothbrush", "🪥", 8, "Cleaning"],
  ["toothpaste", "Toothpaste", "🪥", 10, "Cleaning"],
  ["nail-brush", "Nail Brush", "🧽", 8, "Cleaning"],
  ["bath-towel", "Bath Towel", "🧺", 12, "Cleaning"],
  ["washcloth", "Washcloth", "🧽", 10, "Cleaning"],
  ["hand-wash", "Hand Wash", "🧴", 12, "Cleaning"],
  ["shower-gel", "Shower Gel", "🧴", 22, "Cleaning"],
  ["bath-bomb", "Bath Bomb", "🫧", 24, "Cleaning"],
  ["bath-pouf", "Bath Pouf", "🧽", 15, "Cleaning"],
  ["star-t-shirt", "Star T-Shirt", "👕", 10, "Clothes", undefined, "Tops"],
  ["purple-hoodie", "Purple Hoodie", "🧥", 18, "Clothes", undefined, "Tops"],
  ["varsity-jacket", "Varsity Jacket", "🧥", 28, "Clothes", undefined, "Tops"],
  ["striped-tee", "Striped T-Shirt", "👕", 12, "Clothes", undefined, "Tops"],
  ["mint-sweater", "Mint Sweater", "🧶", 18, "Clothes", undefined, "Tops"],
  ["red-raincoat", "Red Raincoat", "🧥", 24, "Clothes", undefined, "Tops"],
  ["sky-polo", "Sky Blue Polo", "👕", 14, "Clothes", undefined, "Tops"],
  ["yellow-cardigan", "Yellow Cardigan", "🧥", 18, "Clothes", undefined, "Tops"],
  ["denim-jacket", "Denim Jacket", "🧥", 25, "Clothes", undefined, "Tops"],
  ["white-tank", "White Tank Top", "👕", 10, "Clothes", undefined, "Tops"],
  ["lavender-fleece", "Lavender Fleece", "🧥", 22, "Clothes", undefined, "Tops"],
  ["knit-vest", "Green Knit Vest", "🧶", 16, "Clothes", undefined, "Tops"],
  ["red-jersey", "Red Sports Jersey", "👕", 18, "Clothes", undefined, "Tops"],
  ["puff-sleeve-blouse", "Puff-Sleeve Blouse", "👚", 20, "Clothes", undefined, "Tops"],
  ["pink-sweatshirt", "Pink Sweatshirt", "👕", 18, "Clothes", undefined, "Tops"],
  ["blue-striped-long-sleeve", "Blue Striped Long-Sleeve", "👕", 14, "Clothes", undefined, "Tops"],
  ["teal-shorts", "Teal Shorts", "🩳", 10, "Clothes", undefined, "Bottoms"],
  ["blue-jeans", "Blue Jeans", "👖", 16, "Clothes", undefined, "Bottoms"],
  ["pink-skirt", "Pink Skirt", "👗", 18, "Clothes", undefined, "Bottoms"],
  ["lilac-leggings", "Lilac Leggings", "👖", 12, "Clothes", undefined, "Bottoms"],
  ["cargo-trousers", "Cargo Overalls", "👖", 18, "Clothes", undefined, "Bottoms"],
  ["navy-joggers", "Navy Joggers", "👖", 16, "Clothes", undefined, "Bottoms"],
  ["denim-shorts", "Denim Shorts", "🩳", 12, "Clothes", undefined, "Bottoms"],
  ["coral-pleated-skirt", "Coral Pleated Skirt", "👗", 18, "Clothes", undefined, "Bottoms"],
  ["corduroy-trousers", "Corduroy Trousers", "👖", 22, "Clothes", undefined, "Bottoms"],
  ["checked-shorts", "Checked Shorts", "🩳", 12, "Clothes", undefined, "Bottoms"],
  ["black-track-pants", "Black Track Pants", "👖", 16, "Clothes", undefined, "Bottoms"],
  ["lilac-knit-skirt", "Lilac Knit Skirt", "👗", 18, "Clothes", undefined, "Bottoms"],
  ["cuffed-jeans", "Cuffed Jeans", "👖", 20, "Clothes", undefined, "Bottoms"],
  ["olive-hiking-shorts", "Olive Hiking Shorts", "🩳", 14, "Clothes", undefined, "Bottoms"],
  ["aqua-capri-pants", "Aqua Capri Pants", "👖", 16, "Clothes", undefined, "Bottoms"],
  ["pink-tulle-skirt", "Pink Tulle Skirt", "👗", 22, "Clothes", undefined, "Bottoms"],
  ["pirate-outfit", "Pirate Outfit", "🏴‍☠️", 30, "Clothes", undefined, "Dress-Up"],
  ["astronaut-suit", "Astronaut Suit", "🧑‍🚀", 45, "Clothes", undefined, "Dress-Up"],
  ["sunshine-dress", "Sunshine Dress", "👗", 20, "Clothes", undefined, "Dress-Up"],
  ["starry-dress", "Starry Party Dress", "👗", 28, "Clothes", undefined, "Dress-Up"],
  ["polka-dot-dress", "Polka Dot Dress", "👗", 22, "Clothes", undefined, "Dress-Up"],
  ["floral-sundress", "Floral Sundress", "👗", 22, "Clothes", undefined, "Dress-Up"],
  ["velvet-party-dress", "Velvet Party Dress", "👗", 28, "Clothes", undefined, "Dress-Up"],
  ["navy-sailor-dress", "Navy Sailor Dress", "👗", 24, "Clothes", undefined, "Dress-Up"],
  ["mint-garden-dress", "Mint Garden Dress", "👗", 22, "Clothes", undefined, "Dress-Up"],
  ["flamenco-dress", "Flamenco Dress", "💃", 32, "Clothes", undefined, "Dress-Up"],
  ["fairy-costume", "Rainbow Fairy Costume", "🧚", 32, "Clothes", undefined, "Dress-Up"],
  ["dragon-costume", "Dragon Costume", "🐉", 35, "Clothes", undefined, "Dress-Up"],
  ["chef-costume", "Chef Costume", "🧑‍🍳", 24, "Clothes", undefined, "Dress-Up"],
  ["magician-cape", "Magician Cape", "🪄", 28, "Clothes", undefined, "Dress-Up"],
  ["mermaid-costume", "Mermaid Costume", "🧜", 32, "Clothes", undefined, "Dress-Up"],
  ["bee-costume", "Bumblebee Costume", "🐝", 28, "Clothes", undefined, "Dress-Up"],
  ["scarf", "Cozy Scarf", "🧣", 12, "Clothes", undefined, "Accessories"],
  ["cap", "Adventure Cap", "🧢", 18, "Clothes", undefined, "Accessories"],
  ["crown", "Golden Crown", "👑", 35, "Clothes", undefined, "Accessories"],
  ["rainbow-sunglasses", "Rainbow Sunglasses", "🕶️", 14, "Clothes", undefined, "Accessories"],
  ["mint-sun-hat", "Mint Sun Hat", "👒", 12, "Clothes", undefined, "Accessories"],
  ["red-bow-tie", "Red Bow Tie", "🎀", 8, "Clothes", undefined, "Accessories"],
  ["star-hair-clip", "Star Hair Clip", "⭐", 8, "Clothes", undefined, "Accessories"],
  ["heart-glasses", "Heart-Shaped Glasses", "👓", 14, "Clothes", undefined, "Accessories"],
  ["denim-backpack", "Denim Backpack", "🎒", 22, "Clothes", undefined, "Accessories"],
  ["peach-purse", "Peach Crossbody Bag", "👜", 16, "Clothes", undefined, "Accessories"],
  ["patterned-socks", "Patterned Socks", "🧦", 8, "Clothes", undefined, "Accessories"],
  ["teal-rain-boots", "Teal Rain Boots", "🥾", 18, "Clothes", undefined, "Accessories"],
  ["red-mittens", "Red Mittens", "🧤", 10, "Clothes", undefined, "Accessories"],
  ["lavender-earmuffs", "Lavender Earmuffs", "🎧", 12, "Clothes", undefined, "Accessories"],
  ["friendship-bracelet", "Friendship Bracelet", "📿", 8, "Clothes", undefined, "Accessories"],
  ["cat-ear-headband", "Cat-Ear Headband", "🎀", 12, "Clothes", undefined, "Accessories"],
  ["ball", "Beach Ball", "🏀", 8, "Toys"],
  ["teddy", "Teddy Bear", "🧸", 15, "Toys"],
  ["kite", "Rainbow Kite", "🪁", 24, "Toys"],
  ["train", "Toy Train", "🚂", 40, "Toys"],
  ["toy-robot", "Toy Robot", "🤖", 28, "Toys"],
  ["plush-rabbit", "Plush Rabbit", "🐰", 16, "Toys"],
  ["jump-rope", "Jump Rope", "🪢", 10, "Toys"],
  ["board-game", "Board Game", "🎲", 24, "Toys"],
  ["playing-cards", "Playing Cards", "🃏", 12, "Toys"],
  ["toy-car", "Toy Car", "🚗", 18, "Toys"],
  ["building-blocks", "Building Blocks", "🧱", 20, "Toys"],
  ["jigsaw-puzzle", "Jigsaw Puzzle", "🧩", 18, "Toys"],
  ["spinning-top", "Spinning Top", "🌀", 8, "Toys"],
  ["rubber-duck", "Rubber Duck", "🐤", 8, "Toys"],
  ["toy-xylophone", "Toy Xylophone", "🎶", 26, "Toys"],
  ["toy-drum", "Toy Drum", "🥁", 24, "Toys"],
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
  boost: price,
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

export function shopPrice(item: Product, level: number, owned: boolean) {
  if (owned) return 0;
  return careMeterFor(item) === "Happiness" ? item.price : careGain(item, level, false);
}
