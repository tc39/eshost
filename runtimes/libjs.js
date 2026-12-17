// LibJS exposes its test262 host API as `$262` with `--use-test262-global`.
//
// https://github.com/LadybirdBrowser/ladybird/blob/master/Libraries/LibJS/Rust/src/contrib/test262/262_object.rs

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
    // print is defined: https://github.com/LadybirdBrowser/ladybird/blob/11502224791bafa2a4099a1525422202ad4a7d89/Libraries/LibJS/Rust/src/contrib/test262/global_object.rs#L72-L80
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
