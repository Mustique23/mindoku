"use client";

import { create } from "zustand";

import {
  fallbackPuzzle,
  generateSudokuPuzzle,
  parseGrid,
  type SudokuDifficulty,
  type SudokuGrid,
  type SudokuPuzzle,
  type SudokuValue,
} from "@/lib/sudoku/puzzles";
import { isSolved } from "@/lib/sudoku/validator";

type NotesGrid = SudokuValue[][];

type GameState = {
  currentPuzzle: SudokuPuzzle;
  selectedDifficulty: SudokuDifficulty;
  hasGeneratedInitialPuzzle: boolean;
  board: SudokuGrid;
  solution: SudokuGrid;
  givenCells: boolean[];
  notes: NotesGrid;
  selectedIndex: number | null;
  errorFeedback: { index: number; token: number } | null;
  notesMode: boolean;
  mistakes: number;
  hintsUsed: number;
  elapsedSeconds: number;
  isComplete: boolean;
  initializeGeneratedPuzzle: () => void;
  loadPuzzle: (puzzle: SudokuPuzzle) => void;
  setDifficulty: (difficulty: SudokuDifficulty) => void;
  startNewPuzzle: () => void;
  selectCell: (index: number) => void;
  placeNumber: (value: SudokuValue) => void;
  clearCell: () => void;
  toggleNotesMode: () => void;
  useHint: () => void;
  resetGame: () => void;
  tick: () => void;
};

const emptyNotes = (): NotesGrid => Array.from({ length: 81 }, () => []);

function createGameState(
  puzzle: SudokuPuzzle,
  selectedDifficulty = puzzle.difficulty,
  hasGeneratedInitialPuzzle = true,
) {
  const board = parseGrid(puzzle.puzzle);
  const solution = parseGrid(puzzle.solution);

  return {
    currentPuzzle: puzzle,
    selectedDifficulty,
    hasGeneratedInitialPuzzle,
    board,
    solution,
    givenCells: board.map((value) => value !== null),
    notes: emptyNotes(),
    selectedIndex: board.findIndex((value) => value === null),
    errorFeedback: null,
    notesMode: false,
    mistakes: 0,
    hintsUsed: 0,
    elapsedSeconds: 0,
    isComplete: false,
  };
}

function createInitialState() {
  return createGameState(fallbackPuzzle, "medium", false);
}

function withoutNote(notes: NotesGrid, index: number) {
  return notes.map((cellNotes, noteIndex) => (noteIndex === index ? [] : cellNotes));
}

function toggleNote(notes: NotesGrid, index: number, value: SudokuValue) {
  return notes.map((cellNotes, noteIndex) => {
    if (noteIndex !== index) {
      return cellNotes;
    }

    if (cellNotes.includes(value)) {
      return cellNotes.filter((note) => note !== value);
    }

    return [...cellNotes, value].sort();
  });
}

export const useGameStore = create<GameState>((set) => ({
  ...createInitialState(),

  initializeGeneratedPuzzle: () =>
    set((state) => {
      if (state.hasGeneratedInitialPuzzle) {
        return state;
      }

      return createGameState(generateSudokuPuzzle(state.selectedDifficulty), state.selectedDifficulty, true);
    }),

  loadPuzzle: (puzzle) =>
    set((state) => {
      if (state.currentPuzzle.id === puzzle.id) {
        return state;
      }

      return createGameState(puzzle, puzzle.difficulty, true);
    }),

  setDifficulty: (difficulty) => set({ selectedDifficulty: difficulty }),

  startNewPuzzle: () =>
    set((state) => createGameState(generateSudokuPuzzle(state.selectedDifficulty), state.selectedDifficulty, true)),

  selectCell: (index) => {
    if (index < 0 || index > 80) {
      return;
    }

    set({ selectedIndex: index });
  },

  placeNumber: (value) =>
    set((state) => {
      const index = state.selectedIndex;

      if (index === null || state.givenCells[index] || state.isComplete) {
        return state;
      }

      if (state.notesMode) {
        if (state.board[index]) {
          return state;
        }

        return {
          notes: toggleNote(state.notes, index, value),
        };
      }

      if (value !== state.solution[index]) {
        return {
          mistakes: state.mistakes + 1,
          errorFeedback: {
            index,
            token: (state.errorFeedback?.token ?? 0) + 1,
          },
        };
      }

      const nextBoard = state.board.map((cellValue, cellIndex) =>
        cellIndex === index ? value : cellValue,
      );
      const nextNotes = withoutNote(state.notes, index);
      const isComplete = isSolved(nextBoard, state.solution);

      return {
        board: nextBoard,
        notes: nextNotes,
        errorFeedback: null,
        isComplete,
      };
    }),

  clearCell: () =>
    set((state) => {
      const index = state.selectedIndex;

      if (index === null || state.givenCells[index] || state.isComplete) {
        return state;
      }

      return {
        board: state.board.map((value, valueIndex) => (valueIndex === index ? null : value)),
        notes: withoutNote(state.notes, index),
        errorFeedback: null,
      };
    }),

  toggleNotesMode: () => set((state) => ({ notesMode: !state.notesMode })),

  useHint: () =>
    set((state) => {
      if (state.isComplete) {
        return state;
      }

      const hintIndex = state.board.findIndex((value, index) => !state.givenCells[index] && !value);

      if (hintIndex === -1) {
        return state;
      }

      const nextBoard = state.board.map((value, index) =>
        index === hintIndex ? state.solution[hintIndex] : value,
      );

      return {
        board: nextBoard,
        notes: withoutNote(state.notes, hintIndex),
        selectedIndex: hintIndex,
        errorFeedback: null,
        hintsUsed: state.hintsUsed + 1,
        isComplete: isSolved(nextBoard, state.solution),
      };
    }),

  resetGame: () =>
    set((state) =>
      createGameState(state.currentPuzzle, state.selectedDifficulty, state.hasGeneratedInitialPuzzle),
    ),

  tick: () =>
    set((state) => ({
      elapsedSeconds: state.isComplete ? state.elapsedSeconds : state.elapsedSeconds + 1,
    })),
}));
