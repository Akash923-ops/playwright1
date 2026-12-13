import { test as base } from "@playwright/test";
import dotenv from "dotenv";

import { AdminCustomersPage } from "../pages/AdminCustomersPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { RegistrationPage } from "../pages/RegistrationPage";

dotenv.config();

const appUrl = process.env.WEB_APP_URL;

if (!appUrl) {
  throw new Error("WEB_APP_URL must be configured to run web tests.");
}

type PageFixtures = {
  adminCustomersPage: AdminCustomersPage;
  homePage: HomePage;
  loginPage: LoginPage;
  registrationPage: RegistrationPage;
};

export const test = base.extend<PageFixtures>({
  adminCustomersPage: async ({ page }, use) => {
    await use(new AdminCustomersPage(page));
  },
  homePage: async ({ page }, use) => {
    await page.goto(appUrl);
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
});

test.afterEach(async ({ page, context }) => {
  if (!page.isClosed()) {
    await page.close();
  }
  await context.close();
});

export { expect } from "@playwright/test";
