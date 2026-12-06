import type { GrammarQuizId } from "@/features/curriculum/grammar-practice";

export const pictureMatch = "Picture Match";
export const bodyGame = "Misión: partes del cuerpo";
const grammarGameNames = {
  "fill-blank": "Fill in the Blanks",
  "choose-answer": "Choose the Correct Answer",
  "fix-mistake": "Fix the Mistake",
  "grammar-sort": "Grammar Sort",
} as const satisfies Record<GrammarQuizId, string>;

const games = [
  { id: "body-mission", name: bodyGame, description: "Explora las partes del cuerpo.", art: "🧍", color: "mint" },
  { id: "label-picture", name: "Label the Picture", description: "Coloca las palabras en su lugar en la imagen.", art: "📍 🖼️", color: "sky" },
  { id: "match", name: pictureMatch, description: "Une cada dibujo con su palabra.", art: "🖼️ ⚽", color: "blue" },
  { id: "picture-drop", name: "Picture Drop", description: "Arrastra las palabras hasta sus dibujos.", art: "🏷️ 🖼️", color: "sky" },
  { id: "mystery", name: "Mystery Word", description: "Adivina la letra que falta.", art: "🔤 ✏️", color: "green" },
  { id: "phrase", name: "Build a Phrase", description: "Ordena las palabras de la frase.", art: "💬 🧩", color: "pink" },
  { id: "fill-blank", name: grammarGameNames["fill-blank"], description: "Elige las palabras que completan la frase.", art: "✏️ 🧩", color: "lavender" },
  { id: "choose-answer", name: grammarGameNames["choose-answer"], description: "Lee la pregunta y elige la respuesta correcta.", art: "💬 ✅", color: "mint" },
  { id: "fix-mistake", name: grammarGameNames["fix-mistake"], description: "Corrige la parte señalada de la frase.", art: "🔎 ✏️", color: "peach" },
  { id: "grammar-sort", name: grammarGameNames["grammar-sort"], description: "Elige el grupo que corresponde.", art: "🗂️ 🔤", color: "sky" },
  { id: "spell", name: "See It, Hear It, Spell It", description: "Mira o escucha y escribe.", art: "🎧 ⌨️", color: "sky" },
  { id: "scramble", name: "Letter Scramble", description: "Pon las letras en orden.", art: "🔠 🔀", color: "lime" },
  { id: "hunt", name: "Word Hunt", description: "Encuentra palabras en la cuadrícula.", art: "🔡 🔎", color: "lavender" },
  { id: "spot", name: "Look & Find", description: "Completa la palabra y toca el objeto.", art: "✏️ 👀", color: "peach" },
  { id: "sort", name: "Play, Go, Do, Wear?", description: "Clasifica deportes y objetos.", art: "⚽ 🧢", color: "mint" },
  { id: "food-sort", name: "Food Group Sort", description: "Elige el grupo de cada alimento.", art: "🍞 🥦", color: "mint" },
  { id: "food-find", name: "Find the Food", description: "Elige el alimento que pertenece al grupo.", art: "🍎 🔎", color: "peach" },
] as const;

export type Game = Omit<(typeof games)[number], "name"> & { name: string };

export type PracticeUnit = "sports" | "seasons" | "healthy-habits" | "vocabulary";

export function isGrammarQuiz(id: Game["id"]): id is GrammarQuizId {
  return Object.hasOwn(grammarGameNames, id);
}

export function gameName(game: (typeof games)[number], unit: PracticeUnit) {
  if (unit === "sports" && game.id === "grammar-sort") return "Go or Play?";
  return unit === "seasons" && game.id === "sort" ? "Weather, Season or Activity?" : game.name;
}

export function getPracticeGames(availableGames: readonly string[], unit: PracticeUnit) {
  return availableGames.flatMap((name) => games.filter((entry) => {
    if (unit !== "sports" && unit !== "seasons" && (entry.id === "spot" || entry.id === "sort")) return false;
    if (unit !== "healthy-habits" && (entry.id === "food-sort" || entry.id === "food-find")) return false;
    return gameName(entry, unit) === name;
  }));
}
