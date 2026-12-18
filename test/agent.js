import assert from "node:assert";
import os from "node:os";
import { describe, expect, it } from "vitest";

import { Agent } from "../lib/Agent.js";

describe("Agent", () => {
  describe("Agent({ hostArguments })", () => {
    it("accepts a single item string of hostArguments", () => {
      const a = new Agent({
        hostPath: "../",
        hostArguments: "-a",
      });
      return Promise.resolve(a).then((agent) => {
        assert.deepStrictEqual(agent.args, ["-a"]);
      });
    });

    it("a multiple item string of space delimited hostArguments", () => {
      const a = new Agent({
        hostPath: "c:\\",
        hostArguments: "-a -b --c --dee",
      });
      return Promise.resolve(a).then((agent) => {
        assert.deepStrictEqual(agent.args, ["-a", "-b", "--c", "--dee"]);
      });
    });

    it("accepts a single item array of hostArguments", () => {
      const a = new Agent({
        hostPath: "../",
        hostArguments: ["-a"],
      });
      return Promise.resolve(a).then((agent) => {
        assert.deepStrictEqual(agent.args, ["-a"]);
      });
    });

    it("a multiple item array of hostArguments", () => {
      const a = new Agent({
        hostPath: "c:\\",
        hostArguments: ["-a", "-b", "--c", "--dee"],
      });
      return Promise.resolve(a).then((agent) => {
        assert.deepStrictEqual(agent.args, ["-a", "-b", "--c", "--dee"]);
      });
    });

    it("is forgiving of excessive spaces in hostArguments", () => {
      const a = new Agent({
        hostPath: "/do/wa/diddy/",
        hostArguments: "-a     -b --c \t --dee",
      });
      return Promise.resolve(a).then((agent) => {
        assert.deepStrictEqual(agent.args, ["-a", "-b", "--c", "--dee"]);
      });
    });
  });

  describe("Agent({ out })", () => {
    it('accepts an option "out" for a user provided output directory', () => {
      const out = os.tmpdir();
      const a = new Agent({
        out,
      });
      return Promise.resolve(a).then((agent) => {
        expect(agent.out).toEqual(out);
      });
    });
  });
});
