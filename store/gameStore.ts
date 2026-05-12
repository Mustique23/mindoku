"use client";

import { create } from "zustand";

import {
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
  board: SudokuGrid;
  solution: SudokuGrid;
  givenCells: boolean[];
  notes: NotesGrid;
  selectedIndex: number | null;
  notesMode: boolean;
  mistakes: number;
  hintsUsed: number;
  elapsedSeconds: number;
  isComplete: boolean;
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

function createGameState(puzzle: SudokuPuzzle, selectedDifficulty = puzzle.difficulty) {
  const board = parseGrid(puzzle.puzzle);
  const solution = parseGrid(puzzle.solution);

  return {
    currentPuzzle: puzzle,
    selectedDifficulty,
    board,
    solution,
    givenCells: board.map((value) => value !== null),
    notes: emptyNotes(),
    selectedIndex: board.findIndex((value) => value === null),
    notesMode: false,
    mistakes: 0,
    hintsUsed: 0,
    elapsedSeconds: 0,
    isComplete: false,
  };
}

function createInitialState() {
  return createGameState(generateSudokuPuzzle("medium"), "medium");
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

  setDifficulty: (difficulty) => set({ selectedDifficulty: difficulty }),

  startNewPuzzle: () =>
    set((state) => createGameState(generateSudokuPuzzle(state.selectedDifficulty), state.selectedDifficulty)),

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

      if (state.notesMode && !state.board[index]) {
        return {
          notes: toggleNote(state.notes, index, value),
        };
      }

      const nextBoard = state.board.map((cellValue, cellIndex) =>
        cellIndex === index ? value : cellValue,
      );
      const nextNotes = withoutNote(state.notes, index);
      const wasWrongPlacement = value !== state.solution[index];
      const isComplete = isSolved(nextBoard, state.solution);

      return {
        board: nextBoard,
        notes: nextNotes,
        mistakes: state.mistakes + (wasWrongPlacement ? 1 : 0),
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
        hintsUsed: state.hintsUsed + 1,
        isComplete: isSolved(nextBoard, state.solution),
      };
    }),

  resetGame: () => set((state) => createGameState(state.currentPuzzle, state.selectedDifficulty)),

  tick: () =>
    set((state) => ({
      elapsedSeconds: state.isComplete ? state.elapsedSeconds : state.elapsedSeconds + 1,
    })),
}));
