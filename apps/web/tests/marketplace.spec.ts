import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

test("loads real sample requests and opens accessible request details", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Service Requests" }),
  ).toBeVisible();
  const website = page.locator("article").filter({
    has: page.getByRole("button", {
      name: "E-commerce website development",
      exact: true,
    }),
  });
  await expect(website).toBeVisible();
  await expect(website.getByText("3 quotes", { exact: true })).toBeVisible();
  await expect(website.getByText("AED 5,000", { exact: true })).toBeVisible();
  await expect(page.locator(".stat-tile strong")).toHaveCount(3);
  if (process.env.CAPTURE_SCREENSHOTS === "1") {
    await page.screenshot({
      path: "../../docs/screenshots/desktop.jpg",
      type: "jpeg",
      quality: 90,
      animations: "disabled",
    });
  }
  const opener = website.getByRole("button", {
    name: "View details for E-commerce website development",
  });
  await opener.click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: "E-commerce website development" }),
  ).toBeVisible();
  await expect(
    dialog.getByText(
      "Build a responsive online storefront with a product catalogue.",
    ),
  ).toBeVisible();
  await expect(page).toHaveURL(/request=/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
});

test("filters by category and city, searches, and switches layouts", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("article").first()).toBeVisible();
  await page
    .getByRole("button", { name: "IT & Technology", exact: true })
    .click();
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByLabel("City:", { exact: true }).selectOption("Dubai");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page).toHaveURL(/category=IT/);
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await page.getByRole("searchbox", { name: "Search requests" }).fill("tax");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await expect(
    page.getByRole("button", {
      name: "Corporate tax filing support",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Grid view" }).click();
  await expect(page.locator(".request-grid")).toBeVisible();
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.locator(".request-stack")).toBeVisible();
});

test("validates wrong input and creates a persisted mobile request", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator("article").first()).toBeVisible();
  if (process.env.CAPTURE_SCREENSHOTS === "1") {
    await page
      .locator("#create-request")
      .evaluate((element) =>
        element.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await page.screenshot({
      path: "../../docs/screenshots/mobile-form.jpg",
      type: "jpeg",
      quality: 90,
      animations: "disabled",
    });
    await page
      .locator("#browse-title")
      .evaluate((element) =>
        element.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await page.screenshot({
      path: "../../docs/screenshots/mobile.jpg",
      type: "jpeg",
      quality: 90,
      animations: "disabled",
    });
  }
  const create = page.getByRole("button", { name: "Post Request" });
  await create.click();
  await expect(page.locator("#request-title")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(
    page.getByText("Title must be at least 5 characters"),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Browser sample request " + Date.now());
  const title = await page
    .getByRole("textbox", { name: "Title", exact: true })
    .inputValue();
  await page.locator("#request-category").selectOption("IT & Technology");
  await page
    .getByRole("textbox", { name: "Budget (AED)", exact: true })
    .fill("1000.001");
  await page.locator("#request-city").selectOption("Dubai");
  await create.click();
  await expect(page.locator("#request-budget")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page
    .getByRole("textbox", { name: "Budget (AED)", exact: true })
    .fill("1234.50");
  await create.click();
  await expect(
    page.getByText("Request published", { exact: true }),
  ).toBeVisible();
  const card = page
    .locator("article")
    .filter({ has: page.getByRole("button", { name: title, exact: true }) });
  await expect(card).toBeVisible();
  await expect(card.getByText("0 quotes", { exact: true })).toBeVisible();
  await expect(card.getByText("AED 1,234.5", { exact: true })).toBeVisible();
  await expect(page.locator("#request-title")).toHaveValue("");
  await expect(page.locator("#request-category")).toHaveValue("");
  await expect(page.locator("#request-city")).toHaveValue("");
  await expect(page.locator("#request-budget")).toHaveValue("");
  await page.reload();
  await expect(card).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("validates budget ranges and paginates the actual API", async ({
  page,
}) => {
  await page.goto("/?limit=2");
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByRole("button", { name: "Next page" }).first().click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByText("Budget range", { exact: true }).click();
  await page.getByLabel("Min budget (AED)").fill("10000");
  await page.getByLabel("Max budget (AED)").fill("1");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(
    page.getByText("Maximum budget must be at least the minimum budget"),
  ).toBeVisible();
  await page.getByLabel("Max budget (AED)").fill("16000");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await expect(
    page.getByRole("button", {
      name: "Office renovation and fit-out",
      exact: true,
    }),
  ).toBeVisible();
});

test("shows a recoverable API failure and empty results", async ({ page }) => {
  await page.route("**/api/v1/requests?*", (route) => route.abort());
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Could not load requests" }),
  ).toBeVisible();
  await page.unroute("**/api/v1/requests?*");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("article").first()).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search requests" })
    .fill("no-such-service-9f87e");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No requests found" }),
  ).toBeVisible();
});

test("has no horizontal page overflow at common viewport widths", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("article").first()).toBeVisible();
  for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
});
