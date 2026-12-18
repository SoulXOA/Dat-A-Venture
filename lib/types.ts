// Shapes of the content files in content/. Keeping them in one place means
// TypeScript warns us if a mission file is missing something.

export type ChoiceOption = { id: string; label: string };

export type Question = {
  id: string;
  type: "choice" | "number" | "text";
  prompt: string;
  options?: ChoiceOption[];
  hint: string;
};

export type Mission = {
  id: string;
  title: string;
  tier: number;
  skills: string[];
  scenario: string;
  objective: string;
  explanation: string[];
  data?: { caption: string; columns: string[]; rows: string[][] };
  questions: Question[];
};

// Answer keys live in content/answer-keys/ and are only ever read on the server.
export type AnswerKey =
  | {
      type: "choice";
      correct: string;
      wrongFeedback?: Record<string, string>;
      explanation: string;
    }
  | {
      type: "number";
      correct: number;
      tolerance?: number;
      mistakes?: { value: number; feedback: string }[];
      explanation: string;
    }
  | {
      type: "text";
      accepted: string[];
      explanation: string;
    };

export type MissionSummary = { id: string; title: string; objective: string; xp: number };

export type Rank = { title: string; unlockedBy: string | null };
