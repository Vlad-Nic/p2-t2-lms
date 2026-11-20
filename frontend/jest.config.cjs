module.exports = {
    testEnvironment: "jsdom",
    setupFilesAfterEnv: ["<rootDir>/src/test/setupTests.js"],
    transform: {
        "^.+\\.[jt]sx?$": "babel-jest",
    },
    testMatch: [
        "<rootDir>/src/features/courses/tests/**/*.test.js",
        "<rootDir>/src/features/courses/tests/**/*.test.jsx",
    ],
};
