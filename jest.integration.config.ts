import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  displayName: "integration",
  maxWorkers: 1,
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    "^@config/(.*)$": "<rootDir>/config/$1",
    "^@lib/(.*)$": "<rootDir>/src/lib/$1",
    "^@modules/(.*)$": "<rootDir>/src/modules/$1",
    "^@services/(.*)$": "<rootDir>/src/services/$1",
    "^@components/(.*)$": "<rootDir>/src/components/$1",
  },
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: { jsx: "react-jsx" } }],
  },
  testMatch: ["<rootDir>/integration/**/*.test.ts"],
  testPathIgnorePatterns: ["/node_modules/", "/e2e/"],
  setupFiles: ["<rootDir>/integration/setup/load-env.ts"],
  clearMocks: true,
  testTimeout: 30_000,
};

export default config;
