// Browser tests run against a local HTTP server: ES modules and service
// workers do not work from file:// URLs.
const { defineConfig } = require("@playwright/test");

const port = Number(process.env.CLASSROOM_PORT || 4173);

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: /.*\.spec\.cjs$/,
  timeout: 90000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:" + port + "/",
    launchOptions: { executablePath: process.env.CLASSROOM_CHROME || undefined }
  },
  webServer: {
    command: "node scripts/serve.mjs " + port,
    cwd: require("node:path").join(__dirname, ".."),
    url: "http://127.0.0.1:" + port + "/",
    reuseExistingServer: !process.env.CI
  }
});
