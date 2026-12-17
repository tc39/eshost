{
  const vm = require("vm");
  const print = function print(value) {
    console.log(String(value));
  };
  const structuredClone = globalThis.structuredClone;
  const $262 = {
    /* AbstractModuleSource is added below */
    createRealm() {
      const context = vm.createContext({ console, require, print, gc, structuredClone });
      vm.runInContext(this.source, context);
      context.$262.source = this.source;
      context.$262.context = context;
      return context.$262;
    },
    detachArrayBuffer(buffer) {
      structuredClone(buffer, { transfer: [buffer] });
    },
    evalScript(code) {
      if (this.context) {
        return vm.runInContext(code, this.context, { displayErrors: false });
      }
      return vm.runInESHostContext(code, { displayErrors: false });
    },
    gc: globalThis.gc,
    global: globalThis,
    /* No IsHTMLDDA */
    // TODO: Agent
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  // WebAssembly.Module's [[Prototype]] is %AbstractModuleSource% when V8 implements source phase
  // imports, and Function.prototype otherwise.
  // https://webassembly.github.io/esm-integration/js-api/index.html#modules
  if (Object.getPrototypeOf(WebAssembly.Module) !== Function.prototype) {
    $262.AbstractModuleSource = Object.getPrototypeOf(WebAssembly.Module);
  }

  Object.defineProperties(globalThis, {
    print: { value: print, writable: true, enumerable: false, configurable: true },
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
