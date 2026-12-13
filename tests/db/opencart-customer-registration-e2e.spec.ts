import { randomUUID } from "node:crypto";
import dotenv from "dotenv";
import type { RowDataPacket } from "mysql2";

import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { executeQuery } from "../../utils/dbClient";

dotenv.config();

type CustomerRow = RowDataPacket & {
  customer_id: number;
  firstname: string;
  lastname: string;
  email: string;
  status: number;
};

type DateAddedRow = RowDataPacket & {
  date_added: Date | string;
};

type ColumnRow = RowDataPacket & {
  Field: string;
};

const expectedCustomerStatus = 1;

test("Register customer and verify frontend, Admin, and MySQL @master @end-to-end @db @web", async ({
  adminCustomersPage,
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
  const appUrl = process.env.WEB_APP_URL;
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!appUrl) {
    throw new Error("WEB_APP_URL must be configured to run the OpenCart E2E test.");
  }
  if (!adminUsername || !adminPassword) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be configured to run the OpenCart E2E test.",
    );
  }

  let registrationAttempted = false;

  try {
    await test.step("1) Register a customer through the frontend", async () => {
      await homePage.openRegistrationPage();
      expect(await registrationPage.isRegistrationPageExists()).toBeTruthy();

      registrationAttempted = true;
      await registrationPage.completeRegistration(customerDetails);
      expect(await registrationPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
    });

    await test.step("2) Verify the customer in the Admin Portal", async () => {
      await adminCustomersPage.open(appUrl);
      await adminCustomersPage.login(adminUsername, adminPassword);
      await adminCustomersPage.openCustomerList();
      await adminCustomersPage.searchByEmail(customerDetails.email);
      expect(await adminCustomersPage.isCustomerDisplayed(customerDetails.email)).toBeTruthy();

      const adminCustomer = await adminCustomersPage.readCustomerDetails(customerDetails.email);
      expect(adminCustomer.firstName).toBe(customerDetails.firstName);
      expect(adminCustomer.lastName).toBe(customerDetails.lastName);
      expect(adminCustomer.email).toBe(customerDetails.email);
      expect(adminCustomer.status).toBe(String(expectedCustomerStatus));
    });

    await test.step("3) Verify the customer in MySQL", async () => {
      const customers = await executeQuery<CustomerRow[]>(
        `SELECT customer_id, firstname, lastname, email, status
         FROM oc_customer
         WHERE email = ?`,
        [customerDetails.email],
      );

      expect(customers, "Exactly one matching customer should exist in oc_customer").toHaveLength(1);
      const customer = customers[0];
      expect(customer.firstname).toBe(customerDetails.firstName);
      expect(customer.lastname).toBe(customerDetails.lastName);
      expect(customer.email).toBe(customerDetails.email);
      expect(customer.status).toBe(expectedCustomerStatus);

      const dateAddedColumns = await executeQuery<ColumnRow[]>(
        "SHOW COLUMNS FROM oc_customer LIKE 'date_added'",
      );
      if (dateAddedColumns.length > 0) {
        const dateAddedRows = await executeQuery<DateAddedRow[]>(
          "SELECT date_added FROM oc_customer WHERE email = ?",
          [customerDetails.email],
        );
        expect(dateAddedRows[0]?.date_added, "date_added should be populated when the column exists")
          .toBeTruthy();
      }
    });
  } finally {
    if (registrationAttempted) {
      await test.step("4) Remove the generated customer record", async () => {
        await executeQuery("DELETE FROM oc_customer WHERE email = ?", [customerDetails.email]);
      });
    }
  }
});
