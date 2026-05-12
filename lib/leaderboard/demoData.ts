import type { SudokuDifficulty } from "@/lib/sudoku/puzzles";

export type DemoLeaderboardPlayer = {
  id: string;
  playerName: string;
  city: string;
  brainScoreBase: number;
  timeBase: number;
  accuracyBase: number;
  mistakesBase: number;
  hintsBase: number;
  streakBase: number;
  difficulty: SudokuDifficulty;
};

export const defaultCity = "Astana";

const demoPlayers: DemoLeaderboardPlayer[] = [
  {
    id: "demo-aigerim",
    playerName: "Aigerim",
    city: "Astana",
    brainScoreBase: 91,
    timeBase: 426,
    accuracyBase: 98,
    mistakesBase: 0,
    hintsBase: 1,
    streakBase: 18,
    difficulty: "medium",
  },
  {
    id: "demo-daniel",
    playerName: "Daniel",
    city: "Almaty",
    brainScoreBase: 88,
    timeBase: 462,
    accuracyBase: 97,
    mistakesBase: 1,
    hintsBase: 0,
    streakBase: 12,
    difficulty: "hard",
  },
  {
    id: "demo-saniya",
    playerName: "Saniya",
    city: "Astana",
    brainScoreBase: 85,
    timeBase: 511,
    accuracyBase: 96,
    mistakesBase: 1,
    hintsBase: 1,
    streakBase: 21,
    difficulty: "medium",
  },
  {
    id: "demo-timur",
    playerName: "Timur",
    city: "Shymkent",
    brainScoreBase: 82,
    timeBase: 548,
    accuracyBase: 94,
    mistakesBase: 2,
    hintsBase: 1,
    streakBase: 9,
    difficulty: "medium",
  },
  {
    id: "demo-mira",
    playerName: "Mira",
    city: "Astana",
    brainScoreBase: 79,
    timeBase: 604,
    accuracyBase: 93,
    mistakesBase: 2,
    hintsBase: 2,
    streakBase: 7,
    difficulty: "hard",
  },
  {
    id: "demo-nur",
    playerName: "Nur",
    city: "Karaganda",
    brainScoreBase: 76,
    timeBase: 648,
    accuracyBase: 91,
    mistakesBase: 3,
    hintsBase: 1,
    streakBase: 5,
    difficulty: "medium",
  },
  {
    id: "demo-arman",
    playerName: "Arman",
    city: "Astana",
    brainScoreBase: 73,
    timeBase: 701,
    accuracyBase: 90,
    mistakesBase: 3,
    hintsBase: 2,
    streakBase: 4,
    difficulty: "easy",
  },
  {
    id: "demo-elina",
    playerName: "Elina",
    city: "Almaty",
    brainScoreBase: 70,
    timeBase: 736,
    accuracyBase: 88,
    mistakesBase: 4,
    hintsBase: 2,
    streakBase: 3,
    difficulty: "medium",
  },
  {
    id: "demo-ruslan",
    playerName: "Ruslan",
    city: "Astana",
    brainScoreBase: 67,
    timeBase: 779,
    accuracyBase: 86,
    mistakesBase: 4,
    hintsBase: 3,
    streakBase: 2,
    difficulty: "easy",
  },
  {
    id: "demo-leila",
    playerName: "Leila",
    city: "Other",
    brainScoreBase: 64,
    timeBase: 842,
    accuracyBase: 84,
    mistakesBase: 5,
    hintsBase: 3,
    streakBase: 1,
    difficulty: "medium",
  },
];

export function getDemoLeaderboardPlayers() {
  return demoPlayers;
}

export function getDemoSeed(dateKey: string) {
  return dateKey.split("").reduce((hash, character) => {
    return Math.imul(hash, 33) ^ character.charCodeAt(0);
  }, 5381);
}
