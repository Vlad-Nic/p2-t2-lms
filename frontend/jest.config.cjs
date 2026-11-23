module.exports = {
    testEnvironment: "jsdom",
    setupFilesAfterEnv: ["<rootDir>/src/test/setupTests.js"],
    transform: {
        "^.+\\.[jt]sx?$": "babel-jest",
    },
    testMatch: [
        "<rootDir>/src/**/*.test.{js,jsx}",
        "<rootDir>/src/**/*.spec.{js,jsx}",
    ],
};

// Handle stylesheet imports in component tests.
module.exports.moduleNameMapper = {
    ...(module.exports.moduleNameMapper || {}),
    '\\.css$': '<rootDir>/src/test/styleMock.cjs',
};
