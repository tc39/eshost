// JavaScriptCore exposes its test262 host API as `$262`.
//
// https://github.com/WebKit/WebKit/blob/main/Source/JavaScriptCore/jsc.cpp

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
    // evalScript finds its realm through `this.global`.
    // https://github.com/WebKit/WebKit/blob/631a2bab2e07168d5b3b6c8a67ef1fd6c3144318/Source/JavaScriptCore/jsc.cpp#L2650
    evalScript: native262.evalScript.bind(native262),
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
    // print is defined: https://github.com/WebKit/WebKit/blob/631a2bab2e07168d5b3b6c8a67ef1fd6c3144318/Source/JavaScriptCore/jsc.cpp#L673
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
