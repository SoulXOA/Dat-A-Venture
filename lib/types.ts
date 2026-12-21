// Shapes of the content files in content/. Keeping them in one place means
// TypeScript warns us if a mission file is missing something.

export type ChoiceOption = { id: string; label: string };

export type Question = {
  id: string;
  type: "choice" | "number" | "text" | "sql";
  prompt: string;
  options?: ChoiceOption[];
  hint: string;
  /** SQL questions: text already in the editor when the question opens. */
  starter?: string;
  /** Casework: how an analyst approaches this step, shown above the question. */
  guide?: string;
};

export type DataTableContent = { caption: string; columns: string[]; rows: string[][] };

export type Mission = {
  id: string;
  /** "case" for Casework; Chapter 1 missions leave it out. */
  kind?: "case";
  /** Who sends the brief, when it isn't the player's manager. */
  from?: string;
  title: string;
  tier: number;
  skills: string[];
  scenario: string;
  objective: string;
  explanation: string[];
  data?: DataTableContent;
  /** Extra tables shown under the first one, e.g. a lookup table. */
  moreData?: DataTableContent[];
  /** Database tables the player can query in SQL questions. */
  tables?: string[];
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
    }
  | {
      type: "sql";
      /** A correct query. Its result is stored in content/answer-keys/sql-expected.json. */
      solution: string;
      /** true when the order of rows matters (ORDER BY missions). */
      ordered?: boolean;
      explanation: string;
    };

/** A query result: column names and rows of values. */
export type QueryResult = { columns: string[]; rows: (string | number | null)[][] };

export type MissionSummary = { id: string; title: string; objective: string; xp: number };

export type CaseSummary = MissionSummary & {
  level: string;
  minutes: number;
  skills: string[];
  /** Who designed the case, credited on the Casework page. */
  designer: string;
};

export type Rank = { title: string; unlockedBy: string | null; message?: string };

/** One rung of the career ladder, with its fictional base salary in AUD a year. */
export type LadderRung = { title: string; salary: number };

/**
 * A job offer's terms. Higher pay means less help: hints and "Show answer"
 * come later (DECISIONS.md D22). XP is the same on every contract.
 */
export type Contract = {
  id: string;
  name: string;
  pay: number;
  hintAfter: number;
  revealAfter: number;
  summary: string;
  pitch: string;
};
