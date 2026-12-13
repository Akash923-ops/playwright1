import { Locator, Page } from "@playwright/test";

export type AdminCustomerDetails = {
  firstName: string;
  lastName: string;
  email: string;
  status: string;
};

export class AdminCustomersPage {
  private readonly page: Page;

  // Locators
  private readonly usernameField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly customersMenu: Locator;
  private readonly customerListLink: Locator;
  private readonly customerEmailFilter: Locator;
  private readonly filterButton: Locator;
  private readonly firstNameField: Locator;
  private readonly lastNameField: Locator;
  private readonly emailField: Locator;
  private readonly statusField: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.usernameField = page.getByPlaceholder("Username", { exact: true });
    this.passwordField = page.getByPlaceholder("Password", { exact: true });
    this.loginButton = page.getByRole("button", { name: "Login", exact: true });
    this.customersMenu = page.getByRole("link", { name: "Customers", exact: true }).first();
    this.customerListLink = page.getByRole("link", { name: "Customers", exact: true }).last();
    this.customerEmailFilter = page.getByPlaceholder("E-Mail", { exact: true });
    this.filterButton = page.getByRole("button", { name: "Filter", exact: true });
    this.firstNameField = page.getByLabel("First Name", { exact: true });
    this.lastNameField = page.getByLabel("Last Name", { exact: true });
    this.emailField = page.getByLabel("E-Mail", { exact: true });
    this.statusField = page.getByLabel("Status", { exact: true });
  }

  /**
   * Opens the Admin Portal using the frontend application URL.
   * @param appUrl - Configured OpenCart frontend URL
   */
  async open(appUrl: string): Promise<void> {
    const adminUrl = new URL(appUrl);
    adminUrl.pathname = `${adminUrl.pathname.replace(/\/+$/, "")}/admin/index.php`;
    await this.page.goto(adminUrl.toString());
  }

  /**
   * Signs in to the Admin Portal.
   * @param username - Configured administrator username
   * @param password - Configured administrator password
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameField.fill(username);
    await this.passwordField.fill(password);
    await this.loginButton.click();
  }

  /**
   * Opens the customer list from the Admin Portal navigation.
   */
  async openCustomerList(): Promise<void> {
    await this.customersMenu.click();
    await this.customerListLink.click();
  }

  /**
   * Filters the customer list by email address.
   * @param email - Email address to search for
   */
  async searchByEmail(email: string): Promise<void> {
    await this.customerEmailFilter.fill(email);
    await this.filterButton.click();
  }

  /**
   * Checks whether the filtered customer is displayed.
   * @param email - Customer email address
   * @returns Promise<boolean> - true when a matching customer row is visible
   */
  async isCustomerDisplayed(email: string): Promise<boolean> {
    return this.getCustomerRow(email).isVisible();
  }

  /**
   * Opens the matching customer record and reads its details.
   * @param email - Customer email address
   * @returns Promise<AdminCustomerDetails> - Customer details displayed in Admin
   */
  async readCustomerDetails(email: string): Promise<AdminCustomerDetails> {
    await this.getCustomerRow(email).getByRole("link", { name: "Edit", exact: true }).click();

    return {
      firstName: await this.firstNameField.inputValue(),
      lastName: await this.lastNameField.inputValue(),
      email: await this.emailField.inputValue(),
      status: await this.statusField.inputValue(),
    };
  }

  private getCustomerRow(email: string): Locator {
    return this.page.getByRole("row").filter({ hasText: email });
  }
}
