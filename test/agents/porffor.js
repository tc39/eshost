import { describe, expect, it } from "vitest";

import PorfforAgent from "../../lib/agents/porffor.js";

/*
foo(); @
*/
const SYNTAX_ERROR = `/path/to/file.js:1

SyntaxError: Unexpected end of input
`;

/*
function foo() {
    throw new Error("boom");
}
function bar() {
    foo();
}
function baz() {
    bar();
}
baz();
*/
const RUNTIME_ERROR = `Uncaught Error: boom
`;

describe("PorfforAgent", () => {
  describe("parseError", () => {
    it.each([
      {
        error: SYNTAX_ERROR,
        expected: {
          name: "SyntaxError",
          message: "Unexpected end of input",
          stack: [
            {
              fileName: "/path/to/file.js",
              lineNumber: 1,
            },
          ],
        },
      },
      {
        error: RUNTIME_ERROR,
        expected: {
          name: "Error",
          message: "boom",
          stack: [],
        },
      },
    ])("case %#", ({ error, expected }) => {
      const agent = new PorfforAgent();
      const parsed = agent.parseError(error);
      expect(parsed).toEqual(expected);
    });
  });
});
