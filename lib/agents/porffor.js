import fs from "node:fs";

import * as runtimePath from "../runtime-path.js";
import { ConsoleAgent } from "../ConsoleAgent.js";

const ERROR_REGEXP = /^Uncaught (?!exception$)(?<name>.+?)(?:: (?<message>.+))?$/m;
const SYNTAX_ERROR_REGEXP = /^(?<fileName>.+):(?<lineNumber>\d+)\n\n(?<name>.+?): (?<message>.+)$/m;

class PorfforAgent extends ConsoleAgent {
  static RUNTIME = fs.readFileSync(runtimePath.for("porffor"), "utf8");

  async evalScript(code, options = {}) {
    if (options.module && this.args[0] !== "--module") {
      this.args.unshift("--module");
    }

    if (!options.module && this.args[0] === "--module") {
      this.args.shift();
    }

    return super.evalScript(code, options);
  }

  parseError(str) {
    const syntaxErrorMatch = SYNTAX_ERROR_REGEXP.exec(str);
    if (syntaxErrorMatch) {
      const { fileName, lineNumber, name, message } = syntaxErrorMatch.groups;
      return {
        name,
        message,
        stack: [
          {
            fileName,
            lineNumber: Number(lineNumber),
          },
        ],
      };
    }

    const errorMatch = ERROR_REGEXP.exec(str);
    if (errorMatch) {
      const { name, message = "" } = errorMatch.groups;
      return {
        name,
        message,
        stack: [],
      };
    }

    return null;
  }
}

export default PorfforAgent;
