export const companions = [
  { id: "dragon", name: "Chispitas", description: "Un dragón lleno de magia", image: "/homepage/my-little-friend-dragon.webp" },
  { id: "water-creature", name: "La Criatura del Agua", description: "Water Creature", image: "/myfriend/water-creature-updated.webp" },
  { id: "kitten", name: "El Gatito", description: "Kitten", image: "/myfriend/kitten.webp" },
  { id: "fairy", name: "El Hada", description: "Fairy", image: "/myfriend/fairy.webp" },
  { id: "fox", name: "El Zorrito", description: "Fox", image: "/myfriend/fox.webp" },
  { id: "panda", name: "El Panda", description: "Panda", image: "/myfriend/panda.webp" },
  { id: "unicorn", name: "El Unicornio", description: "Unicorn", image: "/myfriend/unicorn.webp" },
  { id: "dog", name: "El Perro", description: "Dog", image: "/myfriend/dog.webp" },
  { id: "griffin", name: "El Grifo", description: "Griffin", image: "/myfriend/griffin.webp" },
  { id: "dino", name: "El Dino", description: "Dino", image: "/myfriend/dino.webp" },
] as const;

export const AVAILABLE_COMPANION_IDS: readonly string[] = companions.map((friend) => friend.id);
