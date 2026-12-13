# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\opencart-login-datadriven.spec.ts >> Invalid login [row 4] @master @datadriven @web
- Location: tests\web\opencart-login-datadriven.spec.ts:54:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
Call log:
  - navigating to "http://localhost/opencart/upload/", waiting until "load"

```

# Test source

```ts
  1  | import { test as base } from "@playwright/test";
  2  | import dotenv from "dotenv";
  3  | 
  4  | import { HomePage } from "../pages/HomePage";
  5  | import { LoginPage } from "../pages/LoginPage";
  6  | import { RegistrationPage } from "../pages/RegistrationPage";
  7  | 
  8  | dotenv.config();
  9  | 
  10 | const appUrl = process.env.WEB_APP_URL;
  11 | 
  12 | if (!appUrl) {
  13 |   throw new Error("WEB_APP_URL must be configured to run web tests.");
  14 | }
  15 | 
  16 | type PageFixtures = {
  17 |   homePage: HomePage;
  18 |   loginPage: LoginPage;
  19 |   registrationPage: RegistrationPage;
  20 | };
  21 | 
  22 | export const test = base.extend<PageFixtures>({
  23 |   homePage: async ({ page }, use) => {
> 24 |     await page.goto(appUrl);
     |                ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
  25 |     await use(new HomePage(page));
  26 |   },
  27 |   loginPage: async ({ page }, use) => {
  28 |     await use(new LoginPage(page));
  29 |   },
  30 |   registrationPage: async ({ page }, use) => {
  31 |     await use(new RegistrationPage(page));
  32 |   },
  33 | });
  34 | 
  35 | test.afterEach(async ({ page, context }) => {
  36 |   if (!page.isClosed()) {
  37 |     await page.close();
  38 |   }
  39 |   await context.close();
  40 | });
  41 | 
  42 | export { expect } from "@playwright/test";
  43 | 
```