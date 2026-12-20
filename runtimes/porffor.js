/* global console, Porffor */
{
  const detachArrayBuffer = Porffor.arraybuffer.detach;
  const gc = Porffor.gc;
  const print = function print(value) {
    console.log(String(value));
  };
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
    print: { value: print, writable: true, enumerable: false, configurable: true },
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
