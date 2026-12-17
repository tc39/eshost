// GraalJS exposes its test262 host API as `$262` with `--js.test262-mode=true`.
//
// https://github.com/oracle/graaljs/blob/master/graal-js/src/com.oracle.truffle.js/src/com/oracle/truffle/js/builtins/testing/Test262Builtins.java

{
  const native262 = globalThis.$262;
  const $262 = {
    /* AbstractModuleSource is added below */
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
    agent: native262.agent,
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  // GraalJS only defines AbstractModuleSource with --js.source-phase-imports, which defaults to the value of
  // --js.webassembly (off by default).
  // https://github.com/oracle/graaljs/blob/2111f83f5cdc64114c7e8cc13bf08ad4a76933b3/graal-js/src/com.oracle.truffle.js/src/com/oracle/truffle/js/runtime/builtins/JSTest262.java#L69-L71
  // https://github.com/oracle/graaljs/blob/2111f83f5cdc64114c7e8cc13bf08ad4a76933b3/graal-js/src/com.oracle.truffle.js/src/com/oracle/truffle/js/runtime/JSContextOptions.java#L919
  if ("AbstractModuleSource" in native262) {
    $262.AbstractModuleSource = native262.AbstractModuleSource;
  }

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/oracle/graaljs/blob/9d3df3bf885faf268185587bb6c1de268c46fa91/graal-js/src/com.oracle.truffle.js/src/com/oracle/truffle/js/builtins/GlobalBuiltins.java#L285
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
