import safari from "selenium-webdriver/safari.js";

import { WebDriverAgent } from "../WebDriverAgent.js";

class SafariAgent extends WebDriverAgent {
  constructor(options) {
    if (options.hostPath) {
      throw new Error("Safari agent does not support custom binary paths");
    }

    super(options, () => {
      const driverOptions = new safari.Options({
        webSocketUrl: true,
      });
      return safari.Driver.createSession(driverOptions);
    });
  }
}

export default SafariAgent;
