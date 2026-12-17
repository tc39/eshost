// engine262 exposes its test262 host API as `$262`.
//
// https://github.com/engine262/engine262/blob/main/src/host-defined/test262-intrinsics.mts

{
  const native262 = globalThis.$262;
  const $262 = {
    AbstractModuleSource: native262.AbstractModuleSource,
    createRealm() {
      const realm = native262.createRealm();
      realm.evalScript(this.source);
      realm.global.$262.source = this.source;
      return realm.global.$262;
    },
    detachArrayBuffer: native262.detachArrayBuffer,
    evalScript: native262.evalScript,
    gc: native262.gc,
    global: globalThis,
    /* No IsHTMLDDA */
    /* No agent */
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/engine262/engine262/blob/647dc4ad005057984782ed2047ff3d85b3679392/src/host-defined/test262-intrinsics.mts#L52
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
