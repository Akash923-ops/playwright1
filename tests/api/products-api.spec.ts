import { join } from "node:path";

import Ajv from "ajv";
import { test, expect } from "@playwright/test";
import dotenv from "dotenv";

import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("Fake Store Products API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/$/, "");
  const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);

  test("GET - All Products @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
    expect(response.status(), "The products endpoint should return HTTP 200").toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), "The products response should be an array").toBeTruthy();
    expect(products.length, "At least one product should be returned").toBeGreaterThan(0);

    for (const product of products) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          title: expect.any(String),
          price: expect.any(Number),
          category: expect.any(String),
          image: expect.any(String),
        }),
      );
    }
  });

  test("GET - Product by ID @master @sanity @api", async ({ request }) => {
    const endpoint = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "A valid product ID should return HTTP 200").toBe(200);

    const product = await response.json();
    expect(product.id, "The returned product ID should match the requested ID").toBe(PRODUCT_ID);
    expect(product).toEqual(
      expect.objectContaining({
        title: expect.any(String),
        price: expect.any(Number),
        category: expect.any(String),
        image: expect.any(String),
      }),
    );
  });

  test("GET - Products with limit @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_PRODUCTS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The limited products endpoint should return HTTP 200").toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), "The limited products response should be an array").toBeTruthy();
    expect(products.length, "The response should contain the requested number of products").toBe(
      LIMIT,
    );
  });

  test("GET - Products sorted ascending @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_PRODUCTS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "Ascending product sorting should return HTTP 200").toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), "The sorted products response should be an array").toBeTruthy();
    const ids = products.map((product: { id: number }) => product.id);
    expect(ids.length, "The response should include products to sort").toBeGreaterThan(0);
    expect(ids, "Product IDs should be in ascending order").toEqual(
      [...ids].sort((first: number, second: number) => first - second),
    );
  });

  test("GET - Products sorted descending @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_PRODUCTS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "Descending product sorting should return HTTP 200").toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), "The sorted products response should be an array").toBeTruthy();
    const ids = products.map((product: { id: number }) => product.id);
    expect(ids.length, "The response should include products to sort").toBeGreaterThan(0);
    expect(ids, "Product IDs should be in descending order").toEqual(
      [...ids].sort((first: number, second: number) => second - first),
    );
  });

  test("GET - All Product Categories @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
    expect(response.status(), "The categories endpoint should return HTTP 200").toBe(200);

    const categories = await response.json();
    expect(Array.isArray(categories), "The categories response should be an array").toBeTruthy();
    expect(categories.length, "At least one product category should be returned").toBeGreaterThan(
      0,
    );
    expect(categories.every((category: unknown) => typeof category === "string")).toBeTruthy();
  });

  test("GET - Products by category @master @regression @api", async ({ request }) => {
    const category = "electronics";
    const endpoint = Routes.GET_PRODUCTS_BY_CATEGORY.replace("{category}", category);
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The category endpoint should return HTTP 200").toBe(200);

    const products = await response.json();
    expect(Array.isArray(products), "The category response should be an array").toBeTruthy();
    expect(products.length, "The selected category should contain products").toBeGreaterThan(0);
    expect(
      products.every((product: { category: string }) => product.category === category),
      "Every returned product should belong to the requested category",
    ).toBeTruthy();
  });

  test("POST - Create Product @master @regression @api", async ({ request }) => {
    const productData = RandomDataUtil.generateProductPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
      data: productData,
    });
    expect(response.status(), "Creating a product should return HTTP 201").toBe(201);

    const createdProduct = await response.json();
    expect(createdProduct.id, "The create response should contain a product ID").toEqual(
      expect.any(Number),
    );
    expect(createdProduct).toEqual(expect.objectContaining(productData));
  });

  test("PUT - Update Product @master @regression @api", async ({ request }) => {
    const productData = RandomDataUtil.generateUpdatedProductPayload();
    const endpoint = Routes.UPDATE_PRODUCT.replace("{id}", String(PRODUCT_ID));
    const response = await request.put(`${BASE_URL}${endpoint}`, { data: productData });
    expect(response.status(), "Updating a product should return HTTP 200").toBe(200);

    const updatedProduct = await response.json();
    expect(updatedProduct.id, "The update response should retain the requested ID").toBe(PRODUCT_ID);
    expect(updatedProduct).toEqual(expect.objectContaining(productData));
  });

  test("DELETE - Product @master @regression @api", async ({ request }) => {
    const endpoint = Routes.DELETE_PRODUCT.replace("{id}", String(PRODUCT_ID));
    const response = await request.delete(`${BASE_URL}${endpoint}`);
    expect(response.status(), "Deleting a product should return HTTP 200").toBe(200);

    const deletedProduct = await response.json();
    expect(deletedProduct.id, "The delete response should identify the deleted product").toBe(
      PRODUCT_ID,
    );
  });

  test("SCHEMA - Product response @master @regression @api", async ({ request }) => {
    const endpoint = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${endpoint}`);
    expect(response.status(), "The product schema request should return HTTP 200").toBe(200);

    const product = await response.json();
    const schema = DataProvider.readJson(
      join(process.cwd(), "api", "schemas", "product_api_schema (1).json"),
    );
    const validate = new Ajv().compile(schema);
    const isValid = validate(product);

    expect(
      isValid,
      `Product response schema validation errors: ${JSON.stringify(validate.errors)}`,
    ).toBeTruthy();
  });
});
