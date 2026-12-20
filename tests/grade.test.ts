import { describe, expect, it } from "vitest";
import { grade, parseNumber } from "@/lib/grade";
import type { AnswerKey } from "@/lib/types";

const choice: AnswerKey = { type: "choice", correct: "b", wrongFeedback: { a: "Not a store." }, explanation: "One order." };
const number: AnswerKey = {
  type: "number",
  correct: 200,
  tolerance: 0.01,
  mistakes: [{ value: 40, feedback: "That's the average." }],
  explanation: "Add them up.",
};
const text: AnswerKey = { type: "text", accepted: ["store", "the store column"], explanation: "Store says where." };

describe("multiple choice", () => {
  it("accepts the right option", () => expect(grade(choice, "b")).toEqual({ correct: true, explanation: "One order." }));
  it("explains a known wrong option", () => expect(grade(choice, "a")).toEqual({ correct: false, feedback: "Not a store." }));
  it("gives general feedback for other wrong options", () => expect(grade(choice, "d").correct).toBe(false));
});

describe("numbers", () => {
  it.each(["200", "200.00", "$200", " 200 ", "$200.004"])("accepts %s", (answer) => {
    expect(grade(number, answer).correct).toBe(true);
  });
  it("rejects a wrong number", () => expect(grade(number, "199").correct).toBe(false));
  it("recognises a common mistake", () => {
    expect(grade(number, "40")).toEqual({ correct: false, feedback: "That's the average." });
  });
  it("asks for a number when the answer isn't one", () => {
    expect(grade(number, "two hundred")).toEqual({ correct: false, feedback: "Please enter a number, like 42 or 42.50." });
  });
  it("parses thousands separators", () => expect(parseNumber("$1,200.50")).toBe(1200.5));
  it("rejects empty input", () => expect(parseNumber("   ")).toBeNull());
});

describe("short text", () => {
  it("ignores case and extra spaces", () => expect(grade(text, "  The   Store column ").correct).toBe(true));
  it("rejects other text", () => expect(grade(text, "date").correct).toBe(false));
});
