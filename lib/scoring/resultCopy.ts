export type BrainSharpnessResultCopy = {
  title: string;
  message: string;
  badge: string;
};

export function getBrainSharpnessResultCopy(score: number): BrainSharpnessResultCopy {
  if (score >= 90) {
    return {
      title: "Elite focus",
      message: "Your Brain Sharpness is up. You moved with speed, precision, and calm control.",
      badge: "Exceptional clarity",
    };
  }

  if (score >= 75) {
    return {
      title: "Sharp session",
      message: "You trained your focus today. One focused session beats another scroll.",
      badge: "Strong clarity",
    };
  }

  if (score >= 55) {
    return {
      title: "Solid training",
      message: "You showed up and sharpened the pattern work. Consistency compounds.",
      badge: "Focus logged",
    };
  }

  return {
    title: "Room to sharpen",
    message: "The session still counts. Come back tomorrow to keep your clarity streak.",
    badge: "Training logged",
  };
}
