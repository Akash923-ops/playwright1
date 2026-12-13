import { join } from "node:path";

import Ajv from "ajv";
import { test, expect } from "@playwright/test";
import dotenv from "dotenv";

import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("Fake Store Carts API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/$/, "");
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const CART_ID = Number(process.env.CART_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const START_DATE = process.env.START_DATE ?? "2019-12-10";
  const END_DATE = process.env.END_DATE ?? "2020-10-10";

  test("GET - All Carts @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
    expect(response.status(), "The carts endpoint should return HTTP 200").toBe(200);

    const carts = await response.json();
    expect(Array.isArray(carts), "The carts response should be an array").toBeTruthy();
    expect(carts.length, "At least one cart should be returned").toBeGreaterThan(0);
  });

  test("GET - Cart by ID @master @sanity @api", async ({ request }) => {
    const endpoint = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "A valid cart ID should return HTTP 200").toBe(200);

    const cart = await response.json();
    expect(cart.id, "The returned cart ID should match the requested ID").toBe(CART_ID);
  });

  test("GET - Carts by date range @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_CARTS_BY_DATE_RANGE.replace(
      "{startdate}",
      encodeURIComponent(START_DATE),
    ).replace("{enddate}", encodeURIComponent(END_DATE));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The date-filtered carts endpoint should return HTTP 200").toBe(200);

    const carts = await response.json();
    expect(Array.isArray(carts), "The date-filtered response should be an array").toBeTruthy();

    const rangeStart = Date.parse(`${START_DATE}T00:00:00.000Z`);
    const rangeEnd = Date.parse(`${END_DATE}T23:59:59.999Z`);
    for (const cart of carts) {
      const cartDate = Date.parse(cart.date);
      expect(Number.isNaN(cartDate), "Each cart should contain a parseable date").toBeFalsy();
      expect(cartDate, "Cart dates should not precede the requested range").toBeGreaterThanOrEqual(
        rangeStart,
      );
      expect(cartDate, "Cart dates should not exceed the requested range").toBeLessThanOrEqual(
        rangeEnd,
      );
    }
  });

  test("GET - Carts by user @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_USER_CART.replace("{userId}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The user carts endpoint should return HTTP 200").toBe(200);

    const carts = await response.json();
    expect(Array.isArray(carts), "The user carts response should be an array").toBeTruthy();
    expect(
      carts.every((cart: { userId: number }) => cart.userId === USER_ID),
      "Every returned cart should belong to the requested user",
    ).toBeTruthy();
  });

  test("GET - Carts with limit @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_CARTS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The limited carts endpoint should return HTTP 200").toBe(200);

    const carts = await response.json();
    expect(Array.isArray(carts), "The limited carts response should be an array").toBeTruthy();
    expect(carts.length, "The response should contain the requested number of carts").toBe(LIMIT);
  });

  test("GET - Carts sorted ascending and descending @master @regression @api", async ({
    request,
  }) => {
    const ascendingEndpoint = Routes.GET_CARTS_SORTED.replace("{order}", "asc");
    const ascendingResponse = await request.get(`${BASE_URL}${ascendingEndpoint}`);
    expect(ascendingResponse.status(), "Ascending cart sorting should return HTTP 200").toBe(200);
    const ascendingCarts = await ascendingResponse.json();
    expect(Array.isArray(ascendingCarts), "The ascending carts response should be an array").toBeTruthy();
    const ascendingIds = ascendingCarts.map((cart: { id: number }) => cart.id);
    expect(ascendingIds.length, "The ascending response should contain carts").toBeGreaterThan(0);
    expect(ascendingIds, "Cart IDs should be in ascending order").toEqual(
      [...ascendingIds].sort((first: number, second: number) => first - second),
    );

    const descendingEndpoint = Routes.GET_CARTS_SORTED.replace("{order}", "desc");
    const descendingResponse = await request.get(`${BASE_URL}${descendingEndpoint}`);
    expect(descendingResponse.status(), "Descending cart sorting should return HTTP 200").toBe(200);
    const descendingCarts = await descendingResponse.json();
    expect(Array.isArray(descendingCarts), "The descending carts response should be an array").toBeTruthy();
    const descendingIds = descendingCarts.map((cart: { id: number }) => cart.id);
    expect(descendingIds.length, "The descending response should contain carts").toBeGreaterThan(0);
    expect(descendingIds, "Cart IDs should be in descending order").toEqual(
      [...descendingIds].sort((first: number, second: number) => second - first),
    );
  });

  test("POST - Create Cart @master @regression @api", async ({ request }) => {
    const cartData = RandomDataUtil.generateCartPayload(USER_ID);
    const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: cartData });
    expect(response.status(), "Creating a cart should return HTTP 201").toBe(201);

    const createdCart = await response.json();
    expect(createdCart.id, "The create response should contain a cart ID").toEqual(
      expect.any(Number),
    );
    expect(createdCart).toEqual(expect.objectContaining(cartData));
  });

  test("PUT - Update Cart @master @regression @api", async ({ request }) => {
    const cartData = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
    const endpoint = Routes.UPDATE_CART.replace("{id}", String(CART_ID));
    const response = await request.put(`${BASE_URL}${endpoint}`, { data: cartData });
    expect(response.status(), "Updating a cart should return HTTP 200").toBe(200);

    const updatedCart = await response.json();
    expect(updatedCart.id, "The update response should retain the requested cart ID").toBe(CART_ID);
    expect(updatedCart).toEqual(expect.objectContaining(cartData));
  });

  test("DELETE - Cart @master @regression @api", async ({ request }) => {
    const endpoint = Routes.DELETE_CART.replace("{id}", String(CART_ID));
    const response = await request.delete(`${BASE_URL}${endpoint}`);
    expect(response.status(), "Deleting a cart should return HTTP 200").toBe(200);

    const deletedCart = await response.json();
    expect(deletedCart.id, "The delete response should identify the deleted cart").toBe(CART_ID);
  });

  test("SCHEMA - Cart response @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The cart schema request should return HTTP 200").toBe(200);

    const cart = await response.json();
    const schema = DataProvider.readJson(
      join(process.cwd(), "api", "schemas", "cart_api_schema.json"),
    );
    const validate = new Ajv().compile(schema);
    const isValid = validate(cart);

    expect(
      isValid,
      `Cart response schema validation errors: ${JSON.stringify(validate.errors)}`,
    ).toBeTruthy();
  });
});
