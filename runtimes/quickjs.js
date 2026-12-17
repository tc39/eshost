// QuickJS exposes its test262 host API as `$262` in `run-test262`.
//
// https://github.com/bellard/quickjs/blob/master/run-test262.c

{
  const native262 = globalThis.$262;
  const $262 = {
    /* No AbstractModuleSource */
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
    IsHTMLDDA: native262.IsHTMLDDA,
    agent: native262.agent,
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/bellard/quickjs/blob/6daaa0f12ac4614ffe81376f6f86cc962d4693e7/run-test262.c#L946-L947
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
