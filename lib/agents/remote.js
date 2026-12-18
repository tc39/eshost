import { Builder } from "selenium-webdriver";

import { WebDriverAgent } from "../WebDriverAgent.js";

class RemoteAgent extends WebDriverAgent {
  constructor(options) {
    if (typeof options.webdriverServer !== "string") {
      throw new Error("RemoteAgent: 'webdriverServer' is required");
    }
    if (typeof options.capabilities?.browserName !== "string") {
      throw new Error("RemoteAgent: 'capabilities.browserName' is required");
    }
    if (options.hostPath) {
      throw new Error("RemoteAgent: 'hostPath' is not supported");
    }

    super(options, () =>
      new Builder()
        .usingServer(options.webdriverServer)
        .withCapabilities({
          ...options.capabilities,
          webSocketUrl: true,
        })
        .build(),
    );
  }
}

export default RemoteAgent;
