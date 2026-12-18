/* global console */
// Boa exposes its test262 host API as `$262` with `--test262-object`.
//
// https://github.com/boa-dev/boa/blob/main/core/runtime/src/test262.rs

{
  const native262 = globalThis.$262;
  const hasPrint = "print" in globalThis;
  const print = function print(value) {
    console.log(String(value));
  };
  const $262 = {
    /* No AbstractModuleSource */
    createRealm() {
      const realm = native262.createRealm();
      // print needs console, which Boa only registers in the main realm.
      realm.global.console = console;
      realm.evalScript(this.source);
      realm.global.$262.source = this.source;
      return realm.global.$262;
    },
    detachArrayBuffer: native262.detachArrayBuffer,
    evalScript: native262.evalScript,
    gc: native262.gc,
    global: globalThis,
    /* IsHTMLDDA is added below */
    agent: native262.agent,
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  // Boa only defines IsHTMLDDA when built with the annex-b feature.
  // https://github.com/boa-dev/boa/blob/732b01362d06a6c455606dd84013609124b5ece3/core/runtime/src/test262.rs#L125-L132
  if ("IsHTMLDDA" in native262) {
    $262.IsHTMLDDA = native262.IsHTMLDDA;
  }

  Object.defineProperties(globalThis, {
    // Boa's CLI defines print as console.log, which doesn't convert its argument with ToString, and only
    // in the main realm. It uses var there, which makes it enumerable and non-configurable, so its
    // attributes can't be changed.
    // https://github.com/boa-dev/boa/blob/732b01362d06a6c455606dd84013609124b5ece3/cli/src/main.rs#L602
    print: { value: print, writable: true, enumerable: hasPrint, configurable: !hasPrint },
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
