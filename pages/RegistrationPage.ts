import { Locator, Page } from "@playwright/test";

export type RegistrationDetails = {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
};

export class RegistrationPage {
  private readonly page: Page;

  // Locators
  private readonly registrationHeading: Locator;
  private readonly firstNameField: Locator;
  private readonly lastNameField: Locator;
  private readonly emailField: Locator;
  private readonly telephoneField: Locator;
  private readonly passwordField: Locator;
  private readonly passwordConfirmationField: Locator;
  private readonly privacyPolicyCheckbox: Locator;
  private readonly continueButton: Locator;
  private readonly accountCreatedHeading: Locator;
  private readonly myAccountMenu: Locator;
  private readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.registrationHeading = page.getByRole("heading", { name: /register account/i });
    this.firstNameField = page.getByLabel("First Name");
    this.lastNameField = page.getByLabel("Last Name");
    this.emailField = page.getByLabel(/e-?mail/i);
    this.telephoneField = page.getByLabel("Telephone");
    this.passwordField = page.getByLabel("Password", { exact: true });
    this.passwordConfirmationField = page.getByLabel(/password confirm(?:ation)?/i);
    this.privacyPolicyCheckbox = page.getByRole("checkbox");
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
    this.accountCreatedHeading = page.getByRole("heading", {
      name: "Your Account Has Been Created!",
      exact: true,
    });
    this.myAccountMenu = page.getByRole("link", { name: "My Account", exact: true }).first();
    this.logoutLink = page.getByRole("link", { name: "Logout", exact: true });
  }

  /**
   * Checks whether the registration page is displayed.
   * @returns Promise<boolean> - true when the registration heading is visible
   */
  async isRegistrationPageExists(): Promise<boolean> {
    return this.registrationHeading.isVisible();
  }

  /**
   * Completes and submits the customer registration form.
   * @param details - Customer details for the registration
   */
  async completeRegistration(details: RegistrationDetails): Promise<void> {
    try {
      await this.firstNameField.fill(details.firstName);
      await this.lastNameField.fill(details.lastName);
      await this.emailField.fill(details.email);
      await this.telephoneField.fill(details.telephone);
      await this.passwordField.fill(details.password);
      await this.passwordConfirmationField.fill(details.password);
      await this.privacyPolicyCheckbox.check();
      await this.continueButton.click();
    } catch (error) {
      console.error("Unable to complete customer registration:", error);
      throw error;
    }
  }

  /**
   * Checks whether the account-created confirmation is displayed.
   * @returns Promise<boolean> - true when the confirmation heading is visible
   */
  async isAccountCreatedConfirmationVisible(): Promise<boolean> {
    return this.accountCreatedHeading.isVisible();
  }

  /**
   * Opens the My Account navigation menu.
   */
  async openMyAccountMenu(): Promise<void> {
    await this.myAccountMenu.click();
  }

  /**
   * Checks whether the authenticated account navigation is available.
   * @returns Promise<boolean> - true when the Logout option is visible
   */
  async isLogoutOptionVisible(): Promise<boolean> {
    return this.logoutLink.isVisible();
  }
}
