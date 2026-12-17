// XS exposes its test262 host API as `$262` in `xst`.
//
// https://github.com/Moddable-OpenSource/moddable/blob/public/xs/tools/xst.c

{
  const native262 = globalThis.$262;
  const $262 = {
    /* No AbstractModuleSource */
    createRealm: native262.createRealm,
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

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/Moddable-OpenSource/moddable/blob/5ecb509b60e88d3313044f8f2c725e4d14c06b88/xs/tools/xst.c#L421
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
