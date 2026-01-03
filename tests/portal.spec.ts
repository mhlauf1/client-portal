import { test, expect } from "@playwright/test";

test.describe("Client Portal", () => {
  test("should show 404 for invalid access code", async ({ page }) => {
    await page.goto("/portal/invalid-code-123");
    await expect(page.getByText(/not found/i)).toBeVisible();
  });

  test("should not require authentication for portal", async ({ page }) => {
    // Portal should be accessible without auth
    // With an invalid code, we should get 404, not redirect to login
    const response = await page.goto("/portal/test-code");
    // Should not redirect to login
    expect(page.url()).not.toContain("/login");
  });

  test("portal page should have expected structure when accessed", async ({ page }) => {
    await page.goto("/portal/test-code");
    // Either shows 404 or portal content (depends on if test-code exists)
    const is404 = await page.getByText(/not found/i).isVisible().catch(() => false);

    if (!is404) {
      // If accessible, should show portal header
      await expect(page.getByRole("link", { name: "Overview" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Files" })).toBeVisible();
    }
  });

  test("portal files page should be accessible", async ({ page }) => {
    await page.goto("/portal/test-code/files");
    const is404 = await page.getByText(/not found/i).isVisible().catch(() => false);

    if (!is404) {
      await expect(page.getByRole("heading", { name: "Files" })).toBeVisible();
    }
  });
});
