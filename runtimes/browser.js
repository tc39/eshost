{
  const print = function print(value) {
    $262.__eshostOutput(String(value));
  };
  const structuredClone = globalThis.structuredClone;
  const $262 = {
    /* No AbstractModuleSource */
    createRealm() {
      const frame = document.createElement("iframe");
      document.body.appendChild(frame);
      const fwin = frame.contentWindow;
      const fdoc = fwin.document;
      const fscript = fdoc.createElement("script");

      // The following is a workaround for a bug in Chromium related to reporting
      // errors produced from evaluating code using `eval`.
      // https://bugs.chromium.org/p/chromium/issues/detail?id=746564
      fdoc.write("<body>");

      fscript.textContent = this.source;
      fdoc.body.appendChild(fscript);
      const f$262 = fwin.$262;
      f$262.source = this.source;
      f$262.__eshostOutput = this.__eshostOutput;
      f$262.__eshostEvalScript = this.__eshostEvalScript;

      return f$262;
    },
    detachArrayBuffer(buffer) {
      structuredClone(buffer, { transfer: [buffer] });
    },
    evalScript(code) {
      // The thrown value may be any value, including undefined.
      let threw = false;
      let error;
      const onerror = window.onerror;
      $262.__eshostEvalScript(globalThis, code, false, (err) => {
        threw = true;
        error = err;
      });
      window.onerror = onerror;
      if (threw) {
        throw error;
      }
    },
    /* No gc */
    global: globalThis,
    IsHTMLDDA: document.all,
    /* No agent */
    destroy() {
      // Removes the iframe that createRealm() created for this realm, if any.
      globalThis.frameElement?.remove();
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    print: { value: print, writable: true, enumerable: false, configurable: true },
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
