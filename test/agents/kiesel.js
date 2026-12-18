import { describe, expect, it } from "vitest";

import KieselAgent from "../../lib/agents/kiesel.js";

/*
foo(); @
*/
const SYNTAX_ERROR = `foo(); @
       ^
Uncaught exception: SyntaxError: Invalid character '@' (/path/to/file.js:1:8)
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
const RUNTIME_ERROR = `Uncaught exception: Error: boom
  at fn foo
  at fn bar
  at fn baz
`;

describe("KieselAgent", () => {
  describe("parseError", () => {
    it.each([
      {
        error: SYNTAX_ERROR,
        expected: {
          name: "SyntaxError",
          message: "Invalid character '@'",
          stack: [
            {
              fileName: "/path/to/file.js",
              lineNumber: 1,
              columnNumber: 8,
            },
          ],
        },
      },
      {
        error: RUNTIME_ERROR,
        expected: {
          name: "Error",
          message: "boom",
          stack: [
            {
              source: "  at fn foo",
              functionName: "foo",
            },
            {
              source: "  at fn bar",
              functionName: "bar",
            },
            {
              source: "  at fn baz",
              functionName: "baz",
            },
          ],
        },
      },
    ])("case %#", ({ error, expected }) => {
      const agent = new KieselAgent();
      const parsed = agent.parseError(error);
      expect(parsed).toEqual(expected);
    });
  });
});
