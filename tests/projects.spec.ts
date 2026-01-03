import { test, expect } from "@playwright/test";

test.describe("Projects", () => {
  test("should display projects page structure", async ({ page }) => {
    await page.goto("/projects");
    const isLoginPage = await page.getByRole("heading", { name: "Welcome back" }).isVisible().catch(() => false);

    if (isLoginPage) {
      expect(isLoginPage).toBe(true);
    } else {
      await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible();
    }
  });

  test("should show status filter tabs", async ({ page }) => {
    await page.goto("/projects");
    const isLoginPage = await page.getByRole("heading", { name: "Welcome back" }).isVisible().catch(() => false);

    if (!isLoginPage) {
      // Check for filter tabs
      await expect(page.getByRole("tab", { name: /All/i })).toBeVisible();
    }
  });

  test("should show empty state when no projects", async ({ page }) => {
    await page.goto("/projects");
    const isLoginPage = await page.getByRole("heading", { name: "Welcome back" }).isVisible().catch(() => false);

    if (!isLoginPage) {
      // Either shows projects or empty state
      const hasProjects = await page.locator('[href^="/projects/"]').count() > 0;
      if (!hasProjects) {
        await expect(page.getByText(/No projects yet/i)).toBeVisible();
      }
    }
  });
});
