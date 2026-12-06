import { practiceIds, type CurriculumUnit } from "@/features/curriculum/catalog";
import { bodyGame, getPracticeGames } from "../englishworld/sports/game-menu";

export function getUnitActivity({ id, games }: Pick<CurriculumUnit, "id" | "games">) {
  if (id === practiceIds.body && games.includes(bodyGame)) return "body";
  const practice = id === practiceIds.sports ? "sports" : id === practiceIds.seasons ? "seasons"
    : id.startsWith("science-") ? "healthy-habits" : "vocabulary";
  return getPracticeGames(games, practice).length ? practice : null;
}
