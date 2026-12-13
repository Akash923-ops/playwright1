import { Locator, Page } from "@playwright/test";

import { LoginPage } from "./LoginPage";
import { RegistrationPage } from "./RegistrationPage";

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly myAccountMenu: Locator;
  private readonly registerLink: Locator;
  private readonly loginLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.myAccountMenu = page.getByRole("link", { name: "My Account", exact: true }).first();
    this.registerLink = page.getByRole("link", { name: "Register", exact: true });
    this.loginLink = page.getByRole("link", { name: "Login", exact: true });
  }

  /**
   * Opens the customer registration page from the My Account menu.
   * @returns Promise<RegistrationPage> - Registration page object
   */
  async openRegistrationPage(): Promise<RegistrationPage> {
    await this.myAccountMenu.click();
    await this.registerLink.click();
    return new RegistrationPage(this.page);
  }

  /**
   * Opens the customer login page from the My Account menu.
   * @returns Promise<LoginPage> - Login page object
   */
  async openLoginPage(): Promise<LoginPage> {
    await this.myAccountMenu.click();
    await this.loginLink.click();
    return new LoginPage(this.page);
  }
}
