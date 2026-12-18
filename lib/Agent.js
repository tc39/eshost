export class Agent {
  constructor(options = {}) {
    this.options = options;
    this.hostPath = options.hostPath;
    this.args = options.hostArguments || [];
    this.transform = options.transform || ((x) => x);
    this.out = options.out || "";

    if (typeof this.args === "string") {
      this.args = this.args.includes(" ")
        ? this.args.split(" ").filter((v) => v.trim())
        : [this.args];
    }
  }

  compile(code, options) {
    options = options || {};

    code = this.transform(code);

    if (options.async) {
      return code;
    } else {
      return `${code}\n;$262.destroy();`;
    }
  }

  // defaults that do nothing
  async initialize() {}
  async destroy() {}
  async stop() {
    return false;
  }
}
