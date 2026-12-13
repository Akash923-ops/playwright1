import { test, expect } from "@playwright/test";
import dotenv from "dotenv";

import { Routes } from "../../api/endpoints/routes";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/$/, "");
const USER_ID = Number(process.env.USER_ID ?? 1);

test.describe("Fake Store CRUD API Workflows", () => {
  test("Product create, update, and delete workflow @master @end-to-end @api", async ({
    request,
  }) => {
    const productData = RandomDataUtil.generateProductPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
      data: productData,
    });
    expect(createResponse.status(), "Product creation should return HTTP 201").toBe(201);

    const createdProduct = await createResponse.json();
    expect(typeof createdProduct.id, "The workflow should receive a numeric product ID").toBe(
      "number",
    );
    const productId: number = createdProduct.id;
    expect(createdProduct).toEqual(expect.objectContaining(productData));

    const updatedProductData = RandomDataUtil.generateUpdatedProductPayload();
    const updateEndpoint = Routes.UPDATE_PRODUCT.replace("{id}", String(productId));
    const updateResponse = await request.put(`${BASE_URL}${updateEndpoint}`, {
      data: updatedProductData,
    });
    expect(updateResponse.status(), "Product update should return HTTP 200").toBe(200);

    const updatedProduct = await updateResponse.json();
    expect(updatedProduct.id, "The update should use the created product ID").toBe(productId);
    expect(updatedProduct).toEqual(expect.objectContaining(updatedProductData));

    const deleteEndpoint = Routes.DELETE_PRODUCT.replace("{id}", String(productId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteEndpoint}`);
    expect(deleteResponse.status(), "Product deletion should return HTTP 200").toBe(200);
  });

  test("User create, update, and delete workflow @master @end-to-end @api", async ({
    request,
  }) => {
    const userData = RandomDataUtil.generateUserPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
      data: userData,
    });
    expect(createResponse.status(), "User creation should return HTTP 201").toBe(201);

    const createdUser = await createResponse.json();
    expect(typeof createdUser.id, "The workflow should receive a numeric user ID").toBe("number");
    const userId: number = createdUser.id;
    expect(
      createdUser,
      "The Fake Store create-user endpoint returns the generated ID",
    ).toEqual(expect.objectContaining({ id: expect.any(Number) }));

    const updatedUserData = RandomDataUtil.generateUserUpdatePayload();
    const updateEndpoint = Routes.UPDATE_USER.replace("{id}", String(userId));
    const updateResponse = await request.put(`${BASE_URL}${updateEndpoint}`, {
      data: updatedUserData,
    });
    expect(updateResponse.status(), "User update should return HTTP 200").toBe(200);

    const updatedUser = await updateResponse.json();
    expect(updatedUser).toEqual(expect.objectContaining(updatedUserData));

    const deleteEndpoint = Routes.DELETE_USER.replace("{id}", String(userId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteEndpoint}`);
    expect(deleteResponse.status(), "User deletion should return HTTP 200").toBe(200);
  });

  test("Cart create, update, and delete workflow @master @end-to-end @api", async ({
    request,
  }) => {
    const cartData = RandomDataUtil.generateCartPayload(USER_ID);
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
      data: cartData,
    });
    expect(createResponse.status(), "Cart creation should return HTTP 201").toBe(201);

    const createdCart = await createResponse.json();
    expect(typeof createdCart.id, "The workflow should receive a numeric cart ID").toBe("number");
    const cartId: number = createdCart.id;
    expect(createdCart.userId, "The cart should belong to the configured user").toBe(USER_ID);
    expect(createdCart.products, "The create response should contain the submitted products").toEqual(
      cartData.products,
    );

    const updatedCartData = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
    updatedCartData.products = cartData.products.map((product) => ({
      ...product,
      quantity: product.quantity + 1,
    }));

    const updateEndpoint = Routes.UPDATE_CART.replace("{id}", String(cartId));
    const updateResponse = await request.put(`${BASE_URL}${updateEndpoint}`, {
      data: updatedCartData,
    });
    expect(updateResponse.status(), "Cart update should return HTTP 200").toBe(200);

    const updatedCart = await updateResponse.json();
    expect(updatedCart.id, "The update should use the created cart ID").toBe(cartId);
    expect(updatedCart.userId, "The update should retain the cart's user ID").toBe(USER_ID);
    expect(updatedCart.products, "The product quantity should be updated").toEqual(
      updatedCartData.products,
    );

    const deleteEndpoint = Routes.DELETE_CART.replace("{id}", String(cartId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteEndpoint}`);
    expect(deleteResponse.status(), "Cart deletion should return HTTP 200").toBe(200);
  });
});
