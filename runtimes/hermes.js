/* global HermesInternal, gc */
// Hermes defines `print` itself, and `HermesInternal.detachArrayBuffer` with `-Xhermes-internal-test-methods`.
//
// https://github.com/facebook/hermes/blob/main/lib/VM/JSLib/HermesInternal.cpp

{
  const { detachArrayBuffer } = HermesInternal;
  const $262 = {
    /* No AbstractModuleSource */
    /* No createRealm */
    detachArrayBuffer,
    /* No evalScript */
    gc,
    global: globalThis,
    /* No IsHTMLDDA */
    /* No agent */
    destroy() {
      /* noop */
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/meta/hermes/blob/a16ff0731543ca9ab4d9b18822d0942a445733c4/lib/VM/JSLib/GlobalObject.cpp#L746-L747
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
