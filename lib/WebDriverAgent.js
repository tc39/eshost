import { randomUUID } from "node:crypto";
import { on, once } from "node:events";
import fs from "node:fs";

import { Agent } from "./Agent.js";
import { inception } from "./inception.js";

// TODO: Use https://github.com/tc39/proposal-import-text once Node ships it unflagged
const RUNTIME_JS = inception(
  fs.readFileSync(new URL("../runtimes/browser.js", import.meta.url), "utf8"),
);
const ERROR_STACK_PARSER_JS =
  // error-stack-parser needs StackFrame.
  fs.readFileSync(new URL(import.meta.resolve("stackframe/dist/stackframe.js")), "utf8") +
  fs.readFileSync(
    new URL(import.meta.resolve("error-stack-parser/dist/error-stack-parser.js")),
    "utf8",
  );
const HOST_JS = fs.readFileSync(new URL("../runtimes/browser-host.js", import.meta.url), "utf8");

async function send(bidi, method, params) {
  const response = await bidi.send({ method, params });
  if (response.error) {
    throw new Error(`${method}: ${response.error}: ${response.message}`);
  }
  if (response.result.type === "exception") {
    throw new Error(`${method}: ${response.result.exceptionDetails.text}`);
  }
  return response.result;
}

export class WebDriverAgent extends Agent {
  #createDriver;
  #browser = null;
  #evaluation = null;

  constructor(options, createDriver) {
    super(options);

    this.#createDriver = createDriver;
  }

  async initialize() {
    const driver = await this.#createDriver();
    try {
      const bidi = await driver.getBidi();
      // Socket errors from a dead browser or driver can be ignored, because the next command fails anyway.
      bidi.socket.on("error", () => {});
      if (bidi.socket.readyState === bidi.socket.CONNECTING) {
        await once(bidi.socket, "open");
      }
      await send(bidi, "session.subscribe", { events: ["script.message"] });
      const { context } = await send(bidi, "browsingContext.create", { type: "tab" });
      await send(bidi, "script.evaluate", {
        expression: `${RUNTIME_JS};\n${ERROR_STACK_PARSER_JS};\n${HOST_JS}`,
        target: { context },
        awaitPromise: false,
      });
      this.#browser = { driver, bidi, context };
    } catch (err) {
      await driver.quit().catch(() => {});
      throw err;
    }
  }

  async evalScript(code, options = {}) {
    let module = options.module;
    if (typeof code === "object") {
      module ||= code.attrs.flags.module;
      code = code.contents;
    }
    code = this.compile(code, options);

    const { promise, resolve } = Promise.withResolvers();
    const controller = new AbortController();
    const { signal } = controller;
    const empty = { stdout: "", stderr: "", error: null };
    this.#evaluation = { controller, promise };
    try {
      // Re-initialize if a previous interrupting stop() destroyed the browser.
      if (!this.#browser) {
        await this.initialize();
        if (signal.aborted) {
          return empty;
        }
      }

      const { bidi, context } = this.#browser;
      const channel = randomUUID();
      const messages = on(bidi.socket, "message", { signal });
      await send(bidi, "script.callFunction", {
        // Run the script in a later task so that the command is answered before the script could block the page.
        functionDeclaration:
          "(send, code, module) => { setTimeout(() => __eshostExec(send, code, module)); }",
        arguments: [
          { type: "channel", value: { channel } },
          { type: "string", value: code },
          { type: "boolean", value: !!module },
        ],
        target: { context },
        awaitPromise: false,
      });
      for await (const [data] of messages) {
        const message = JSON.parse(data);
        if (message.method === "script.message" && message.params.channel === channel) {
          const result = JSON.parse(message.params.data.value);
          return { stdout: result.stdout, stderr: "", error: result.error };
        }
      }
      throw new Error("The WebDriver BiDi connection ended without a result");
    } catch (err) {
      if (!signal.aborted) {
        throw err;
      }
      // stop() was called, only destroying the browser interrupts a script that is still running.
      await this.destroy();
      return empty;
    } finally {
      this.#evaluation = null;
      resolve();
    }
  }

  async stop() {
    const evaluation = this.#evaluation;
    if (!evaluation) {
      return false;
    }
    evaluation.controller.abort();
    // The evaluation destroys the browser if the script was already running.
    await evaluation.promise;
    return true;
  }

  async destroy() {
    if (!this.#browser) {
      return;
    }
    const { driver, bidi, context } = this.#browser;
    // Firefox takes about 50 seconds to quit while a script blocks a tab, so we explicitly close the tab first.
    // Selenium still waits for the 30 second timeout even if the WebDriver BiDi socket is closed, so we have to check that too.
    // https://github.com/mozilla-firefox/firefox/blob/34be34871d37dc3306db23e669e9a7b7fc74fa7a/browser/components/sessionstore/SessionStore.sys.mjs#L2673-L2677
    // https://github.com/SeleniumHQ/selenium/blob/dd0f5342f342c9583b2dde8e1619d6babc612ea0/javascript/selenium-webdriver/bidi/index.js#L88-L101
    if (bidi.socket.readyState === bidi.socket.OPEN) {
      await send(bidi, "browsingContext.close", { context, promptUnload: false }).catch(() => {});
    }
    await driver.quit().catch(() => {});
    this.#browser = null;
  }
}
