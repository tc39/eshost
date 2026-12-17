// Kiesel exposes its test262 host functions on the `Kiesel` object.
//
// https://codeberg.org/kiesel-js/kiesel/src/branch/main/src/cli.zig

{
  const Kiesel = globalThis.Kiesel;
  const print = Kiesel.print;
  const $262 = {
    /* No AbstractModuleSource */
    createRealm() {
      const realm = Kiesel.createRealm();
      realm.eval(this.source);
      realm.$262.source = this.source;
      return realm.$262;
    },
    detachArrayBuffer: Kiesel.detachArrayBuffer,
    evalScript: Kiesel.evalScript,
    gc: Kiesel.gc.collect,
    global: globalThis,
    IsHTMLDDA: Kiesel.createIsHTMLDDA(),
    /* No agent */
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    print: { value: print, writable: true, enumerable: false, configurable: true },
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
