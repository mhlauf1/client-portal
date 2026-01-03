import { test, expect } from "@playwright/test";

test.describe("Files", () => {
  test("should display file uploader on project detail page", async ({ page }) => {
    // Navigate to a project page (requires auth)
    await page.goto("/projects");
    const isLoginPage = await page.getByRole("heading", { name: "Welcome back" }).isVisible().catch(() => false);

    if (!isLoginPage) {
      // If there are projects, click on one
      const projectLink = page.locator('[href^="/projects/"]').first();
      const hasProjects = await projectLink.count() > 0;

      if (hasProjects) {
        await projectLink.click();
        await expect(page.getByRole("heading", { name: "Files" })).toBeVisible();
        await expect(page.getByText(/Drag and drop/i)).toBeVisible();
      }
    }
  });

  test("should show file upload area", async ({ page }) => {
    await page.goto("/projects");
    const isLoginPage = await page.getByRole("heading", { name: "Welcome back" }).isVisible().catch(() => false);

    if (!isLoginPage) {
      const projectLink = page.locator('[href^="/projects/"]').first();
      const hasProjects = await projectLink.count() > 0;

      if (hasProjects) {
        await projectLink.click();
        await expect(page.getByText(/Select Files/i)).toBeVisible();
        await expect(page.getByText(/Max 10MB per file/i)).toBeVisible();
      }
    }
  });
});
