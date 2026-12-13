import { join } from "node:path";

import Ajv from "ajv";
import { test, expect } from "@playwright/test";
import dotenv from "dotenv";

import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("Fake Store Users API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/$/, "");
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);

  test("GET - All Users @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
    expect(response.status(), "The users endpoint should return HTTP 200").toBe(200);

    const users = await response.json();
    expect(Array.isArray(users), "The users response should be an array").toBeTruthy();
    expect(users.length, "At least one user should be returned").toBeGreaterThan(0);
  });

  test("GET - User by ID @master @sanity @api", async ({ request }) => {
    const endpoint = Routes.GET_USER_BY_ID.replace("{id}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "A valid user ID should return HTTP 200").toBe(200);

    const user = await response.json();
    expect(user.id, "The returned user ID should match the requested ID").toBe(USER_ID);
  });

  test("GET - Users with limit @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_USERS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The limited users endpoint should return HTTP 200").toBe(200);

    const users = await response.json();
    expect(Array.isArray(users), "The limited users response should be an array").toBeTruthy();
    expect(users.length, "The response should contain the requested number of users").toBe(LIMIT);
  });

  test("GET - Users sorted ascending and descending @master @regression @api", async ({
    request,
  }) => {
    const ascendingEndpoint = Routes.GET_USERS_SORTED.replace("{order}", "asc");
    const ascendingResponse = await request.get(`${BASE_URL}${ascendingEndpoint}`);
    expect(ascendingResponse.status(), "Ascending user sorting should return HTTP 200").toBe(200);
    const ascendingUsers = await ascendingResponse.json();
    expect(Array.isArray(ascendingUsers), "The ascending users response should be an array").toBeTruthy();
    const ascendingIds = ascendingUsers.map((user: { id: number }) => user.id);
    expect(ascendingIds.length, "The ascending response should contain users").toBeGreaterThan(0);
    expect(ascendingIds, "User IDs should be in ascending order").toEqual(
      [...ascendingIds].sort((first: number, second: number) => first - second),
    );

    const descendingEndpoint = Routes.GET_USERS_SORTED.replace("{order}", "desc");
    const descendingResponse = await request.get(`${BASE_URL}${descendingEndpoint}`);
    expect(descendingResponse.status(), "Descending user sorting should return HTTP 200").toBe(200);
    const descendingUsers = await descendingResponse.json();
    expect(Array.isArray(descendingUsers), "The descending users response should be an array").toBeTruthy();
    const descendingIds = descendingUsers.map((user: { id: number }) => user.id);
    expect(descendingIds.length, "The descending response should contain users").toBeGreaterThan(0);
    expect(descendingIds, "User IDs should be in descending order").toEqual(
      [...descendingIds].sort((first: number, second: number) => second - first),
    );
  });

  test("POST - Create User @master @regression @api", async ({ request }) => {
    const userData = RandomDataUtil.generateUserPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: userData });
    expect(response.status(), "Creating a user should return HTTP 201").toBe(201);

    const createdUser = await response.json();
    expect(createdUser.id, "The create response should contain a user ID").toEqual(
      expect.any(Number),
    );
    expect(
      createdUser,
      "The Fake Store create-user endpoint returns the generated ID",
    ).toEqual({ id: expect.any(Number) });
  });

  test("PUT - Update User @master @regression @api", async ({ request }) => {
    const userData = RandomDataUtil.generateUserUpdatePayload();
    const endpoint = Routes.UPDATE_USER.replace("{id}", String(USER_ID));
    const response = await request.put(`${BASE_URL}${endpoint}`, { data: userData });
    expect(response.status(), "Updating a user should return HTTP 200").toBe(200);

    const updatedUser = await response.json();
    expect(updatedUser).toEqual(expect.objectContaining(userData));
  });

  test("DELETE - User @master @regression @api", async ({ request }) => {
    const endpoint = Routes.DELETE_USER.replace("{id}", String(USER_ID));
    const response = await request.delete(`${BASE_URL}${endpoint}`);
    expect(response.status(), "Deleting a user should return HTTP 200").toBe(200);

    const deletedUser = await response.json();
    expect(deletedUser.id, "The delete response should identify the deleted user").toBe(USER_ID);
  });

  test("SCHEMA - User response @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_USER_BY_ID.replace("{id}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The user schema request should return HTTP 200").toBe(200);

    const user = await response.json();
    const schema = DataProvider.readJson(
      join(process.cwd(), "api", "schemas", "user_api_schema (6).json"),
    );
    const validate = new Ajv().compile(schema);
    const isValid = validate(user);

    expect(
      isValid,
      `User response schema validation errors: ${JSON.stringify(validate.errors)}`,
    ).toBeTruthy();
  });
});
