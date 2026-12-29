import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
if (!["localhost", "127.0.0.1"].includes(new URL(baseURL).hostname)) {
  throw new Error(
    "Browser tests must run against a local sample-data instance",
  );
}
const managedServers = process.env.PLAYWRIGHT_MANAGE_SERVERS === "1";
const localApi = "http://127.0.0.1:4000/api/v1";
if (managedServers) {
  const databaseUrl = process.env.DATABASE_URL;
  const database =
    databaseUrl && URL.canParse(databaseUrl) ? new URL(databaseUrl) : undefined;
  if (
    baseURL !== "http://127.0.0.1:3000" ||
    process.env.NEXT_PUBLIC_API_URL !== localApi ||
    process.env.WEB_ORIGIN !== baseURL ||
    !database ||
    !["postgres:", "postgresql:"].includes(database.protocol) ||
    !["localhost", "127.0.0.1"].includes(database.hostname) ||
    !database.pathname.endsWith("_test")
  ) {
    throw new Error(
      "Managed browser tests require a local dedicated sample test database and loopback API/web URLs",
    );
  }
}
const workspaceRoot = resolve(__dirname, "../..");

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  timeout: 30000,
  expect: { timeout: 10000 },
  reporter: "list",
  ...(managedServers
    ? {
        webServer: [
          {
            command: "npm run start -w @rfq/api",
            cwd: workspaceRoot,
            url: `${localApi}/health`,
            reuseExistingServer: false,
            timeout: 60_000,
          },
          {
            command: "npm run start -w @rfq/web -- -H 127.0.0.1 -p 3000",
            cwd: workspaceRoot,
            url: baseURL,
            reuseExistingServer: false,
            timeout: 60_000,
          },
        ],
      }
    : {}),
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    viewport: { width: 1440, height: 1000 },
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? {
          executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
        }
      : {},
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
