/* global Kiesel */
// Kiesel exposes its test262 host functions on the `Kiesel` object.
//
// https://codeberg.org/kiesel-js/kiesel/src/branch/main/src/cli.zig

{
  const {
    createIsHTMLDDA,
    createRealm,
    detachArrayBuffer,
    evalScript,
    gc: { collect: gc },
    print,
  } = Kiesel;
  const IsHTMLDDA = createIsHTMLDDA();
  const $262 = {
    /* No AbstractModuleSource */
    createRealm() {
      const realm = createRealm();
      realm.eval(this.source);
      realm.$262.source = this.source;
      return realm.$262;
    },
    detachArrayBuffer,
    evalScript,
    gc,
    global: globalThis,
    IsHTMLDDA,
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
