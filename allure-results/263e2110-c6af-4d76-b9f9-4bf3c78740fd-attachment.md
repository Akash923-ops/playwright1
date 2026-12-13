# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\user-registration.spec.ts >> User registration test @master @sanity @regression @web
- Location: tests\web\user-registration.spec.ts:16:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
Call log:
  - navigating to "http://localhost/opencart/upload/", waiting until "load"

```

# Test source

```ts
  1  | import { test as base, expect } from "@playwright/test";
  2  | import dotenv from "dotenv";
  3  | 
  4  | import { HomePage } from "../pages/HomePage";
  5  | import { RegistrationPage } from "../pages/RegistrationPage";
  6  | 
  7  | dotenv.config();
  8  | 
  9  | const appUrl = process.env.WEB_APP_URL;
  10 | 
  11 | if (!appUrl) {
  12 |   throw new Error("WEB_APP_URL must be configured to run web tests.");
  13 | }
  14 | 
  15 | type PageFixtures = {
  16 |   homePage: HomePage;
  17 |   registrationPage: RegistrationPage;
  18 | };
  19 | 
  20 | export const test = base.extend<PageFixtures>({
  21 |   homePage: async ({ page }, use) => {
> 22 |     await page.goto(appUrl);
     |                ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/upload/
  23 |     await use(new HomePage(page));
  24 |   },
  25 |   registrationPage: async ({ page }, use) => {
  26 |     await use(new RegistrationPage(page));
  27 |   },
  28 | });
  29 | 
  30 | test.afterEach(async ({ page, context }) => {
  31 |   if (!page.isClosed()) {
  32 |     await page.close();
  33 |   }
  34 |   await context.close();
  35 | });
  36 | 
  37 | export { expect } from "@playwright/test";
  38 | 
```