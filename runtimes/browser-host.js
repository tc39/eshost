/* global $262, ErrorStackParser */
{
  const evalScript = (window, code, module, onError) => {
    const script = window.document.createElement("script");
    if (module) {
      script.type = "module";
    }
    script.textContent = code;
    window.onerror = (message, file, row, col, err) => {
      onError(err);
    };
    window.document.body.appendChild(script);
  };

  const exec = (send, code, module) => {
    const result = { stdout: "", error: null };
    const realm = $262.createRealm();
    // The browser runtime's createRealm() passes these on to realms created by the evaluated code.
    realm.__eshostOutput = (value) => {
      result.stdout += value + "\n";
    };
    realm.__eshostEvalScript = evalScript;
    const destroy = realm.destroy;
    realm.destroy = () => {
      destroy();
      send(JSON.stringify(result));
    };

    evalScript(realm.global, code, module, (err) => {
      result.error = {
        name: err.name,
        message: err.message,
        stack: err.stack ? ErrorStackParser.parse(err) : null,
      };
      realm.destroy();
    });
  };

  globalThis.__eshostExec = exec;
}
