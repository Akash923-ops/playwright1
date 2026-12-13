import { Locator, Page } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly loginHeading: Locator;
  private readonly emailField: Locator;
  private readonly passwordField: Locator;
  private readonly continueButton: Locator;
  private readonly accountHeading: Locator;
  private readonly loginWarning: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.loginHeading = page.getByRole("heading", { name: "Account Login", exact: true });
    this.emailField = page.getByLabel("E-Mail Address", { exact: true });
    this.passwordField = page.getByLabel("Password", { exact: true });
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
    this.accountHeading = page.getByRole("heading", { name: "My Account", exact: true });
    this.loginWarning = page.getByText(
      "Warning: No match for E-Mail Address and/or Password.",
      { exact: false },
    );
  }

  /**
   * Checks whether the login page is displayed.
   * @returns Promise<boolean> - true when the login heading is visible
   */
  async isLoginPageExists(): Promise<boolean> {
    return this.loginHeading.isVisible();
  }

  /**
   * Submits the customer login form.
   * @param email - Customer email address
   * @param password - Customer password
   */
  async login(email: string, password: string): Promise<void> {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
    await this.continueButton.click();
  }

  /**
   * Checks whether the authenticated account page is displayed.
   * @returns Promise<boolean> - true when the account heading is visible
   */
  async isAccountPageExists(): Promise<boolean> {
    return this.accountHeading.isVisible();
  }

  /**
   * Checks whether the invalid-credentials warning is displayed.
   * @returns Promise<boolean> - true when the login warning is visible
   */
  async isLoginWarningVisible(): Promise<boolean> {
    return this.loginWarning.isVisible();
  }

  /**
   * Checks whether native browser validation rejected a credential field.
   * @returns Promise<boolean> - true when either credential field is invalid
   */
  async hasNativeValidationError(): Promise<boolean> {
    const emailIsInvalid = await this.emailField.evaluate(
      (field: HTMLInputElement) => !field.validity.valid,
    );
    const passwordIsInvalid = await this.passwordField.evaluate(
      (field: HTMLInputElement) => !field.validity.valid,
    );
    return emailIsInvalid || passwordIsInvalid;
  }
}
