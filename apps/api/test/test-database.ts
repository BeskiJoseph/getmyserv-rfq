/**
 * Tests are opt-in and must use a dedicated database. This prevents accidental
 * test writes to the configured application database.
 */
export function getTestDatabaseUrl(): string {
  const value = process.env.TEST_DATABASE_URL;
  if (!value || !URL.canParse(value)) {
    throw new Error(
      "Set TEST_DATABASE_URL to a dedicated PostgreSQL test database",
    );
  }
  const test = new URL(value);
  const name = decodeURIComponent(test.pathname.slice(1));
  if (
    !["postgres:", "postgresql:"].includes(test.protocol) ||
    !name.endsWith("_test")
  ) {
    throw new Error(
      "TEST_DATABASE_URL must name a PostgreSQL database ending in _test",
    );
  }
  const application = process.env.DATABASE_URL;
  if (application && URL.canParse(application)) {
    const app = new URL(application);
    if (
      app.hostname === test.hostname &&
      (app.port || "5432") === (test.port || "5432") &&
      decodeURIComponent(app.pathname) === decodeURIComponent(test.pathname)
    ) {
      throw new Error("Test database must be separate from DATABASE_URL");
    }
  }
  return value;
}
