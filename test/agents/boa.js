import { stripVTControlCharacters } from "node:util";
import { describe, expect, it } from "vitest";

import BoaAgent from "../../lib/agents/boa.js";

const OUTPUT = `ok
`;

/*
foo(); @
*/
const SYNTAX_ERROR = `Error:\x20
   0: \x1b[91mSyntaxError: unexpected '@' at line 1, col 8\x1b[0m
`;

/*
function foo() {
*/
const SYNTAX_ERROR_ALT = `Error:\x20
   0: \x1b[91mSyntaxError: abrupt end\x1b[0m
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
const RUNTIME_ERROR = `Uncaught Error: Error: boom (/path/to/file.js:10:4)
    at foo (/path/to/file.js:2:11)
    at bar (/path/to/file.js:5:8)
    at baz (/path/to/file.js:8:8)
    at <main> (/path/to/file.js:10:4)
`;

describe("BoaAgent", () => {
  describe("normalizeResult", () => {
    it.each([
      {
        result: {
          stdout: OUTPUT,
          stderr: SYNTAX_ERROR_ALT,
          error: null,
        },
        expected: {
          stdout: OUTPUT,
          stderr: stripVTControlCharacters(SYNTAX_ERROR_ALT),
          error: null,
        },
      },
      {
        result: {
          stdout: OUTPUT,
          stderr: SYNTAX_ERROR,
          error: null,
        },
        expected: {
          stdout: OUTPUT,
          stderr: stripVTControlCharacters(SYNTAX_ERROR),
          error: null,
        },
      },
      {
        result: {
          stdout: `${OUTPUT}${RUNTIME_ERROR}`,
          stderr: "",
          error: null,
        },
        expected: {
          stdout: OUTPUT,
          stderr: RUNTIME_ERROR,
          error: null,
        },
      },
    ])("case %#", ({ result, expected }) => {
      const agent = new BoaAgent();
      const normalized = agent.normalizeResult(result);
      expect(normalized).toEqual(expected);
    });
  });

  describe("parseError", () => {
    it.each([
      {
        error: stripVTControlCharacters(SYNTAX_ERROR),
        expected: {
          name: "SyntaxError",
          message: "unexpected '@'",
          stack: [
            {
              lineNumber: 1,
              columnNumber: 8,
            },
          ],
        },
      },
      {
        error: stripVTControlCharacters(SYNTAX_ERROR_ALT),
        expected: {
          name: "SyntaxError",
          message: "abrupt end",
          stack: [],
        },
      },
      {
        error: RUNTIME_ERROR,
        expected: {
          name: "Error",
          message: "boom",
          stack: [
            {
              source: "    at foo (/path/to/file.js:2:11)",
              functionName: "foo",
              fileName: "/path/to/file.js",
              lineNumber: 2,
              columnNumber: 11,
            },
            {
              source: "    at bar (/path/to/file.js:5:8)",
              functionName: "bar",
              fileName: "/path/to/file.js",
              lineNumber: 5,
              columnNumber: 8,
            },
            {
              source: "    at baz (/path/to/file.js:8:8)",
              functionName: "baz",
              fileName: "/path/to/file.js",
              lineNumber: 8,
              columnNumber: 8,
            },
            {
              source: "    at <main> (/path/to/file.js:10:4)",
              functionName: "<main>",
              fileName: "/path/to/file.js",
              lineNumber: 10,
              columnNumber: 4,
            },
          ],
        },
      },
    ])("case %#", ({ error, expected }) => {
      const agent = new BoaAgent();
      const parsed = agent.parseError(error);
      expect(parsed).toEqual(expected);
    });
  });
});
