import fs from "node:fs";

import * as runtimePath from "../runtime-path.js";
import { ConsoleAgent } from "../ConsoleAgent.js";

const errorRe = /^Uncaught exception: ?\n(?:\[(\w+)\](?: (.*))?|(.*))((?:\n {4}.+)*)/m;
const frameRe = /^(?:(.*) \()?(.*?):(\d+):(\d+)\)?$/;

class LibJSAgent extends ConsoleAgent {
  static RUNTIME = fs.readFileSync(runtimePath.for("libjs"), "utf8");

  constructor(options) {
    super(options);

    this.args.unshift(
      "--disable-ansi-colors",
      "--no-syntax-highlight",
      "--disable-source-location-hints",
      "--use-test262-global",
    );
  }

  async evalScript(code, options = {}) {
    if (options.module && this.args[0] !== "--as-module") {
      this.args.unshift("--as-module");
    }

    if (!options.module && this.args[0] === "--as-module") {
      this.args.shift();
    }

    return super.evalScript(code, options);
  }

  parseError(str) {
    const match = str.match(errorRe);

    if (!match) return null;

    const name = match[1] ?? "";
    const message = match[2] ?? match[3] ?? "";

    const stack = [];
    if (match[4]) {
      const stackTrace = match[4].trim().split("\n");
      stackTrace.forEach((entry) => {
        const trimmedEntry = entry.trim();
        if (trimmedEntry.endsWith(" more calls")) {
          // collapsed 5+ repeated entries
          const calls = parseInt(trimmedEntry.substring(0, trimmedEntry.indexOf(" more calls")));
          for (let i = 0; i < calls; ++i) stack.push(stack[stack.length - 1]);
        } else {
          const frame = trimmedEntry.replace(/^at /, "");
          const location = frame.match(frameRe);
          stack.push(
            location
              ? {
                  functionName: location[1] ?? "",
                  fileName: location[2],
                  lineNumber: location[3],
                  columnNumber: location[4],
                }
              : { functionName: frame },
          );
        }
      });
    }

    return {
      name,
      message,
      stack,
    };
  }

  normalizeResult(result) {
    const match = result.stderr.match(errorRe);

    if (match?.[1] === "SyntaxError" && result.stdout.endsWith(`^\n${match[2]}\n`)) {
      result.stdout = result.stdout.split("\n").slice(0, -4).join("\n");
    }

    return result;
  }
}

export default LibJSAgent;
