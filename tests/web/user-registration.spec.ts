import { randomUUID } from "node:crypto";

import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";

/**
 * Test Case: Successful OpenCart customer registration
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open My Account → Register
 * 2) Complete the registration form with unique customer data
 * 3) Verify account creation and authenticated account navigation
 */
test("User registration test @master @sanity @regression @web", async ({
  homePage,
  registrationPage,
}) => {
  const generatedEmail = RandomDataUtil.getEmail();
  const [emailName, emailDomain] = generatedEmail.split("@");
  const customerDetails = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: `${emailName}+${randomUUID()}@${emailDomain}`,
    telephone: RandomDataUtil.getPhoneNumber(),
    password: RandomDataUtil.getPassword(),
  };

  await test.step("1) Navigate to the registration page", async () => {
    await homePage.openRegistrationPage();
    expect(await registrationPage.isRegistrationPageExists()).toBeTruthy();
  });

  await test.step("2) Register a new customer", async () => {
    await registrationPage.completeRegistration(customerDetails);
  });

  await test.step("3) Verify account creation and account navigation", async () => {
    expect(await registrationPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
    await registrationPage.openMyAccountMenu();
    expect(await registrationPage.isLogoutOptionVisible()).toBeTruthy();
  });

  console.log("✅ Customer registration completed successfully.");
});
