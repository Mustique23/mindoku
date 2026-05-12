import type { RestorableGameProgress } from "@/store/gameStore";

const playProgressKey = "mindoku.playProgress.v1";

export type SavedPlayProgress = RestorableGameProgress & {
  version: 1;
  savedAt: string;
};

export function getSavedPlayProgress(): SavedPlayProgress | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawProgress = window.localStorage.getItem(playProgressKey);
    if (!rawProgress) {
      return null;
    }

    const progress = JSON.parse(rawProgress) as SavedPlayProgress;
    if (!isSavedPlayProgress(progress)) {
      clearSavedPlayProgress();
      return null;
    }

    return progress;
  } catch {
    clearSavedPlayProgress();
    return null;
  }
}

export function savePlayProgress(progress: RestorableGameProgress) {
  if (typeof window === "undefined") {
    return;
  }

  const savedProgress: SavedPlayProgress = {
    ...progress,
    version: 1,
    savedAt: new Date().toISOString(),
  };

  window.localStorage.setItem(playProgressKey, JSON.stringify(savedProgress));
}

export function clearSavedPlayProgress() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(playProgressKey);
}

function isSavedPlayProgress(value: SavedPlayProgress) {
  return (
    value?.version === 1 &&
    value.puzzle?.id &&
    value.puzzle?.puzzle?.length === 81 &&
    value.puzzle?.solution?.length === 81 &&
    Array.isArray(value.board) &&
    value.board.length === 81 &&
    Array.isArray(value.notes) &&
    value.notes.length === 81 &&
    typeof value.elapsedSeconds === "number" &&
    typeof value.mistakes === "number" &&
    typeof value.hintsUsed === "number"
  );
}
