export default {
  testDir: "tests",
  testMatch: "**/*.spec.js",
  workers: 2,
  projects: ["chromium", "firefox", "webkit"].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
};
