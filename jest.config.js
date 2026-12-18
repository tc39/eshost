const jestConfig = {
  collectCoverage: true,
  collectCoverageFrom: ["<rootDir>/lib/**/*.js"],
  coverageDirectory: "./coverage",
  // coverageThreshold: {
  //   global: {
  //     branches: 25,
  //     functions: 25,
  //     lines: 30,
  //     statements: 30,
  //   },
  // },
  rootDir: "./",
  testMatch: ["<rootDir>/test/*.js", "<rootDir>/test/agents/*.js"],
  testPathIgnorePatterns: [],
  // Starting a JVM-based host like Nashorn might take longer than the default 5s timeout
  testTimeout: 15_000,
  transform: {},
  verbose: true,
};

export default jestConfig;
export { jestConfig };
