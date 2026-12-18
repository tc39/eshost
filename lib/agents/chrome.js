import chrome from "selenium-webdriver/chrome.js";

import { WebDriverAgent } from "../WebDriverAgent.js";

class ChromeAgent extends WebDriverAgent {
  constructor(options) {
    super(options, () => {
      const driverOptions = new chrome.Options();
      driverOptions.enableBidi();
      if (options.hostPath) {
        driverOptions.setChromeBinaryPath(options.hostPath);
      }
      return chrome.Driver.createSession(driverOptions);
    });
  }
}

export default ChromeAgent;
