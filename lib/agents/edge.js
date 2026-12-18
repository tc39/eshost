import edge from "selenium-webdriver/edge.js";

import { WebDriverAgent } from "../WebDriverAgent.js";

class EdgeAgent extends WebDriverAgent {
  constructor(options) {
    super(options, () => {
      const driverOptions = new edge.Options();
      driverOptions.enableBidi();
      if (options.hostPath) {
        driverOptions.setEdgeChromiumBinaryPath(options.hostPath);
      }
      return edge.Driver.createSession(driverOptions);
    });
  }
}

export default EdgeAgent;
