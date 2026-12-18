/* global Java, load, loadWithNewGlobal */
{
  // Nashorn has no globalThis
  // eslint-disable-next-line no-shadow-restricted-names
  const globalThis = Function("return this")();
  const $262 = {
    /* No AbstractModuleSource */
    createRealm: function () {
      const realm = loadWithNewGlobal({ script: "this", name: "createRealm" });
      realm.eval(this.source);
      realm.$262.source = this.source;
      return realm.$262;
    },
    /* No detachArrayBuffer */
    evalScript: function (code) {
      return load({ script: code, name: "evalScript" });
    },
    gc: function () {
      Java.type("java.lang.System").gc();
    },
    global: globalThis,
    /* No IsHTMLDDA */
    /* No agent */
    destroy: function () {
      /* noop */
    },
    source: $SOURCE,
  };

  Object.defineProperties(globalThis, {
    // print is defined: https://github.com/openjdk/nashorn/blob/386bda08244b468a94c91a82b0e4f38e315d803d/src/org.openjdk.nashorn/share/classes/org/openjdk/nashorn/internal/objects/Global.java#L166-L168
    $262: { value: $262, writable: true, enumerable: false, configurable: true },
  });
}
