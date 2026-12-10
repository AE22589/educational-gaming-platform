const atlases = [
  { file: "expanded-cleaning-atlas", columns: 4, rows: 4, items: [
    "wide-tooth-comb", "shampoo", "conditioner", "wooden-hairbrush",
    "toothbrush", "toothpaste", "nail-brush", "bath-towel",
    "washcloth", "hand-wash", "shower-gel", "bath-bomb",
    "bath-pouf",
  ] },
  { file: "expanded-tops-atlas", columns: 4, rows: 3, items: [
    "sky-polo", "yellow-cardigan", "denim-jacket", "white-tank",
    "lavender-fleece", "knit-vest", "red-jersey", "puff-sleeve-blouse",
    "pink-sweatshirt", "blue-striped-long-sleeve",
  ] },
  { file: "expanded-bottoms-atlas", columns: 4, rows: 3, items: [
    "denim-shorts", "coral-pleated-skirt", "corduroy-trousers", "checked-shorts",
    "black-track-pants", "lilac-knit-skirt", "cuffed-jeans", "olive-hiking-shorts",
    "aqua-capri-pants", "pink-tulle-skirt",
  ] },
  { file: "expanded-dress-up-atlas", columns: 4, rows: 3, items: [
    "floral-sundress", "velvet-party-dress", "navy-sailor-dress", "mint-garden-dress",
    "flamenco-dress", "fairy-costume", "dragon-costume", "chef-costume",
    "magician-cape", "mermaid-costume", "bee-costume",
  ] },
  { file: "expanded-accessories-atlas", columns: 4, rows: 3, items: [
    "mint-sun-hat", "red-bow-tie", "star-hair-clip", "heart-glasses",
    "denim-backpack", "peach-purse", "patterned-socks", "teal-rain-boots",
    "red-mittens", "lavender-earmuffs", "friendship-bracelet", "cat-ear-headband",
  ] },
  { file: "extra-food-atlas", columns: 3, rows: 2, items: [
    "paella", "spanish-tortilla", "broccoli",
    "grilled-fish", "strawberry-cake", "gazpacho",
  ] },
  { file: "extra-clothes-atlas", columns: 3, rows: 3, items: [
    "striped-tee", "mint-sweater", "red-raincoat",
    "lilac-leggings", "cargo-trousers", "navy-joggers",
    "sunshine-dress", "starry-dress", "polka-dot-dress",
  ] },
  { file: "extra-toys-atlas", columns: 4, rows: 3, items: [
    "toy-robot", "plush-rabbit", "jump-rope", "board-game",
    "playing-cards", "toy-car", "building-blocks", "jigsaw-puzzle",
    "spinning-top", "rubber-duck", "toy-xylophone", "toy-drum",
  ] },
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
