import { describe, expect, it } from "vitest";

import { applyAll, applyReplacement, categorize, countWords, writingScore, type GrammarMatch } from "@/lib/grammar";

function m(id: string, offset: number, length: number, replacements: string[] = []): GrammarMatch {
  return {
    id,
    offset,
    length,
    message: "",
    shortMessage: "",
    replacements,
    ruleId: "R",
    ruleDescription: "",
    category: "grammar",
  };
}

describe("applyReplacement", () => {
  it("replaces the text and shifts later underlines", () => {
    const text = "Their is a error.";
    const result = applyReplacement(text, [m("a", 0, 5, ["There"]), m("b", 9, 1, ["an"])], "b", "an");
    expect(result.text).toBe("Their is an error.");
    const shifted = applyReplacement(text, [m("a", 0, 1), m("b", 9, 1)], "a", "Thee");
    expect(shifted.matches[0]?.offset).toBe(12);
  });

  it("drops underlines that overlap the edited words", () => {
    const result = applyReplacement("abcdef", [m("a", 1, 3), m("b", 2, 2)], "a", "X");
    expect(result.matches).toHaveLength(0);
  });
});

describe("applyAll", () => {
  it("accepts the first suggestion of every issue", () => {
    const text = "Their is a error.";
    const result = applyAll(text, [m("a", 0, 5, ["There"]), m("b", 9, 1, ["an"])]);
    expect(result.text).toBe("There is an error.");
    expect(result.matches).toHaveLength(0);
  });
});

describe("applyAll with neighbouring fixes", () => {
  it("skips a fix right next to an earlier one so they can't conflict", () => {
    const text = "from you're message.";
    const result = applyAll(text, [m("a", 5, 6, ["your"]), m("b", 12, 7, ["messaged"])]);
    expect(result.text).toBe("from your message.");
    expect(result.matches).toHaveLength(1);
  });
});

describe("writingScore", () => {
  it("gives 100 with no issues and 95 for one issue in 100 words", () => {
    expect(writingScore(0, 50)).toBe(100);
    expect(writingScore(1, 100)).toBe(95);
    expect(writingScore(10, 10)).toBe(0);
  });
});

describe("categorize & countWords", () => {
  it("groups typos as spelling and commas as punctuation", () => {
    expect(categorize("misspelling", "TYPOS")).toBe("spelling");
    expect(categorize("typographical", "PUNCTUATION")).toBe("punctuation");
    expect(categorize("misspelling", "CONFUSED_WORDS")).toBe("grammar");
    expect(countWords("Hello there, it's me.")).toBe(4);
  });
});
