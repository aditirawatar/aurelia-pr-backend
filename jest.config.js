const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
module.exports = {
  preset: 'ts-jest',
  testTimeout: 20000,
  testEnvironment: "node",
  testMatch: ['**/tests/**/*.test.ts'],
  transform: {
    ...tsJestTransformCfg,
  },
};

