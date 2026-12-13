import { test, expect } from "@playwright/test";
import dotenv from "dotenv";

import { Routes } from "../../api/endpoints/routes";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("Fake Store Authentication API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/$/, "");

  test("POST - Successful login @master @sanity @api", async ({ request }) => {
    const username = process.env.USERNAME;
    const password = process.env.PASSWORD;

    expect(username, "USERNAME must be configured for the successful login test").toBeTruthy();
    expect(password, "PASSWORD must be configured for the successful login test").toBeTruthy();

    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: { username, password },
    });

    expect(response.status(), "Valid credentials should return HTTP 201").toBe(201);

    const responseBody = await response.json();
    expect(responseBody.token, "The login response should contain a token").toEqual(
      expect.any(String),
    );
    expect(responseBody.token.length, "The authentication token should not be empty").toBeGreaterThan(
      0,
    );
  });

  test("POST - Invalid login @master @regression @api", async ({ request }) => {
    const invalidCredentials = RandomDataUtil.generateInvalidLoginPayload();
    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: invalidCredentials,
    });

    expect(response.status(), "Invalid credentials should return HTTP 401").toBe(401);

    const responseBody = await response.text();
    expect(responseBody, "The API should explain why authentication failed").toBe(
      "username or password is incorrect",
    );
  });
});
