import { describe, expect, test } from "bun:test";
import request from "supertest";
import {
  baseUrl,
  createFixtures,
  createUpdatedPet,
} from "./index.js";

function api() {
  return request(baseUrl);
}

async function createPetForTest() {
  const { pet } = createFixtures();
  const response = await api().post("/pet").send(pet);

  expect(response.status).toBe(200);
  return pet;
}

describe("Functional scenarios", () => {
  test("POST /user creates a user", async () => {
    const { user } = createFixtures();

    const response = await api().post("/user").send(user);

    expect(response.status).toBe(200);
    expect(response.body.code).toBe(200);
    expect(response.body.message).toBe(String(user.id));
  });

  test("GET /user/login logs a user in with query parameters", async () => {
    const { user } = createFixtures();
    await api().post("/user").send(user);

    const response = await api()
      .get("/user/login")
      .query({ username: user.username, password: user.password });

    expect(response.status).toBe(200);
    expect(response.body.code).toBe(200);
    expect(String(response.body.message)).toContain("logged in user session:");
  });

  test("POST /pet creates a pet", async () => {
    const { pet } = createFixtures();

    const response = await api().post("/pet").send(pet);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(pet.id);
    expect(response.body.name).toBe(pet.name);
    expect(response.body.status).toBe("available");
  });

  test("GET /pet/{petId} returns the requested pet by path parameter", async () => {
    const pet = await createPetForTest();

    const response = await api().get(`/pet/${pet.id}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(pet.id);
    expect(response.body.name).toBe(pet.name);
    expect(response.body.status).toBe("available");
  });

  test("PUT /pet updates an existing pet", async () => {
    const pet = await createPetForTest();
    const updatedPet = createUpdatedPet(pet);

    const updateResponse = await api().put("/pet").send(updatedPet);

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.id).toBe(updatedPet.id);
    expect(updateResponse.body.name).toBe(updatedPet.name);
    expect(updateResponse.body.status).toBe("sold");

    const getResponse = await api().get(`/pet/${updatedPet.id}`);

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.name).toBe(updatedPet.name);
    expect(getResponse.body.status).toBe("sold");
  });

  test("POST /store/order places an order for a pet", async () => {
    const pet = await createPetForTest();
    const { order } = createFixtures();
    const orderPayload = { ...order, petId: pet.id };

    const response = await api().post("/store/order").send(orderPayload);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(orderPayload.id);
    expect(response.body.petId).toBe(pet.id);
    expect(response.body.status).toBe("placed");
  });

  test("DELETE /pet/{petId} removes a pet", async () => {
    const pet = await createPetForTest();

    const deleteResponse = await api()
      .delete(`/pet/${pet.id}`)
      .set("api_key", "special-key");

    expect(deleteResponse.status).toBe(200);
    expect(String(deleteResponse.body.message)).toBe(String(pet.id));

    const getResponse = await api().get(`/pet/${pet.id}`);

    expect(getResponse.status).toBe(404);
  });
});

describe("Negative scenarios", () => {
  test("GET /pet/{petId} returns 404 for a non-existent pet", async () => {
    const missingPetId = Date.now() + 999999;

    const response = await api().get(`/pet/${missingPetId}`);

    expect(response.status).toBe(404);
  });

  test("GET /pet/{petId} with a non-numeric id returns the live API's current error behavior", async () => {
    const response = await api().get("/pet/not-a-number");

    expect(response.status).toBe(404);
  });

  test("GET /user/login without query parameters shows the live API's current validation gap", async () => {
    const response = await api().get("/user/login");

    expect(response.status).toBe(200);
    expect(String(response.body.message)).toContain("logged in user session:");
  });

  test("GET /user/login with unknown credentials shows the live API's current validation gap", async () => {
    const response = await api().get("/user/login").query({
      username: `missing-user-${Date.now()}`,
      password: "bad-password",
    });

    expect(response.status).toBe(200);
    expect(String(response.body.message)).toContain("logged in user session:");
  });

  test("DELETE /pet/{petId} with a non-numeric id returns 404", async () => {
    const response = await api()
      .delete("/pet/not-a-number")
      .set("api_key", "special-key");

    expect(response.status).toBe(404);
  });

  test("POST /store/order with a non-existent petId is still accepted by the live API", async () => {
    const { order } = createFixtures();
    const missingPetId = Date.now() + 999999;

    const response = await api().post("/store/order").send({
      ...order,
      petId: missingPetId,
    });

    expect(response.status).toBe(200);
    expect(response.body.petId).toBe(missingPetId);
    expect(response.body.status).toBe("placed");
  });
});

describe("Edge case scenarios", () => {
  test("PUT /pet can update a pet to another valid boundary-like status", async () => {
    const pet = await createPetForTest();
    const updatedPet = {
      ...pet,
      status: "pending",
    };

    const response = await api().put("/pet").send(updatedPet);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("pending");
  });

  test("DELETE /pet/{petId} returns 404 when deleting the same pet twice", async () => {
    const pet = await createPetForTest();

    const firstDelete = await api()
      .delete(`/pet/${pet.id}`)
      .set("api_key", "special-key");
    const secondDelete = await api()
      .delete(`/pet/${pet.id}`)
      .set("api_key", "special-key");

    expect(firstDelete.status).toBe(200);
    expect(secondDelete.status).toBe(404);
  });

  test("POST /pet with an existing id overwrites the current pet data", async () => {
    const pet = await createPetForTest();
    const duplicatePetPayload = {
      ...pet,
      name: `${pet.name}-duplicate-post`,
      status: "pending",
    };

    const postResponse = await api().post("/pet").send(duplicatePetPayload);
    const getResponse = await api().get(`/pet/${pet.id}`);

    expect(postResponse.status).toBe(200);
    expect(postResponse.body.name).toBe(duplicatePetPayload.name);
    expect(postResponse.body.status).toBe("pending");
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.name).toBe(duplicatePetPayload.name);
    expect(getResponse.body.status).toBe("pending");
  });
});
