export const baseUrl = "https://petstore.swagger.io/v2";

export function createFixtures() {
  const seed = Date.now();

  const user = {
    id: seed,
    username: `pet-user-${seed}`,
    firstName: "Pet",
    lastName: "Tester",
    email: `pet-user-${seed}@example.com`,
    password: `secret-${seed}`,
    phone: "1234567890",
    userStatus: 1,
  };

  const pet = {
    id: seed + 1,
    name: `Milo-${seed}`,
    status: "available",
    category: {
      id: 1,
      name: "dogs",
    },
    photoUrls: [`https://example.com/pets/${seed + 1}.jpg`],
    tags: [{ id: 7, name: "friendly" }],
  };

  const order = {
    id: seed + 2,
    petId: seed + 1,
    quantity: 1,
    shipDate: new Date().toISOString(),
    status: "placed",
    complete: false,
  };

  return { user, pet, order };
}

export function createUpdatedPet(pet) {
  return {
    ...pet,
    name: `${pet.name}-updated`,
    status: "sold",
  };
}