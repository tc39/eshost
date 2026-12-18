import firefox from "selenium-webdriver/firefox.js";

import { WebDriverAgent } from "../WebDriverAgent.js";

class FirefoxAgent extends WebDriverAgent {
  constructor(options) {
    super(options, () => {
      const driverOptions = new firefox.Options({
        marionette: true,
      });
      driverOptions.enableBidi();
      if (options.hostPath) {
        driverOptions.setBinary(options.hostPath);
      }
      return firefox.Driver.createSession(driverOptions);
    });
  }
}

export default FirefoxAgent;
