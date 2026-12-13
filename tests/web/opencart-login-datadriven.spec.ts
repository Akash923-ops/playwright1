import { resolve } from "node:path";

import { test, expect } from "../../fixtures/pageFixtures";
import { DataProvider } from "../../utils/DataReader";

type LoginTestCase = {
  testName: string;
  email: string;
  password: string;
  expected: "success" | "failure";
};

function readLoginTestCases(data: unknown): LoginTestCase[] {
  if (!Array.isArray(data)) {
    throw new Error("OpenCart login test data must be a JSON array.");
  }

  return data.map((row: unknown, index: number) => {
    if (typeof row !== "object" || row === null || Array.isArray(row)) {
      throw new Error(`OpenCart login test data row ${index + 1} must be an object.`);
    }

    const testName = "testName" in row ? row.testName : "TestName" in row ? row.TestName : undefined;
    if (
      typeof testName !== "string" ||
      testName.trim() === "" ||
      typeof row.email !== "string" ||
      typeof row.password !== "string" ||
      (row.expected !== "success" && row.expected !== "failure")
    ) {
      throw new Error(`OpenCart login test data row ${index + 1} has invalid or missing fields.`);
    }

    return {
      testName,
      email: row.email,
      password: row.password,
      expected: row.expected,
    };
  });
}

const loginTestCases = readLoginTestCases(
  DataProvider.readJson(resolve(__dirname, "../../testdata/opencart_logindata.Json")),
);

/**
 * Test Case: OpenCart customer login using external JSON test data
 *
 * Tags: @master @datadriven @web
 *
 * Each data row runs as an independent test.
 */
for (const [index, testCase] of loginTestCases.entries()) {
  test(`${testCase.testName} [row ${index + 1}] @master @datadriven @web`, async ({
    homePage,
    loginPage,
  }) => {
    const email = testCase.email.trim() === "" ? "" : testCase.email;
    const password = testCase.password.trim() === "" ? "" : testCase.password;

    await test.step("1) Navigate to the login page", async () => {
      await homePage.openLoginPage();
      expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step("2) Submit the supplied customer credentials", async () => {
      await loginPage.login(email, password);
    });

    await test.step("3) Verify the login result matches the data row", async () => {
      if (testCase.expected === "success") {
        expect(await loginPage.isAccountPageExists()).toBeTruthy();
      } else {
        const warningVisible = await loginPage.isLoginWarningVisible();
        const hasBlankCredential = email === "" || password === "";
        const nativeValidationRejectedInput =
          hasBlankCredential && (await loginPage.hasNativeValidationError());
        expect(warningVisible || nativeValidationRejectedInput).toBeTruthy();
        expect(await loginPage.isAccountPageExists()).toBeFalsy();
      }
    });
  });
}
