{
  const print = function print(value) {
    $262.socket.emit("print", String(value));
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
      f$262.socket = this.socket;
      f$262.destroy = function () {
        document.body.removeChild(frame);
      };

      return f$262;
    },
    detachArrayBuffer(buffer) {
      structuredClone(buffer, { transfer: [buffer] });
    },
    evalScript(code) {
      const s = document.createElement("script");
      s.textContent = code;
      // The thrown value may be any value, including undefined.
      let threw = false;
      let error;
      window.onerror = function (message, file, row, col, err) {
        threw = true;
        error = err;
      };
      document.body.appendChild(s);
      window.onerror = null;

      if (threw) {
        throw error;
      }
    },
    /* No gc */
    global: globalThis,
    IsHTMLDDA: document.all,
    /* No agent */
    destroy() {
      $262.socket.emit("destroy");
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    print: { value: print, writable: true, enumerable: false, configurable: true },
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
