# Pet Store API Tests

Automated API tests for the live Swagger Petstore API: `https://petstore.swagger.io/v2`

## Stack

- Bun
- Supertest
- JavaScript

## Run

```bash
bun install
bun test pet-store.e2e.test.js
```

## Endpoints Tested

- `POST /user`
- `GET /user/login`
- `POST /pet`
- `GET /pet/{petId}`
- `PUT /pet`
- `DELETE /pet/{petId}`
- `POST /store/order`

## Brief Report

| Endpoint | Category | Scenario | Result |
| --- | --- | --- | --- |
| `POST /user` | Functional | Create a new user with unique test data | Passed with `200` |
| `GET /user/login` | Functional | Login using query parameters | Passed with `200` |
| `GET /user/login` | Negative | Call login without query parameters | Live API returned `200` |
| `POST /pet` | Functional | Create a new pet | Passed with `200` |
| `POST /pet` | Edge | Submit another `POST` using an existing pet ID | Live API accepted the overwrite |
| `GET /pet/{petId}` | Functional | Retrieve an existing pet by path parameter | Passed with `200` |
| `GET /pet/{petId}` | Negative | Retrieve a non-existent pet | Passed with `404` |
| `GET /pet/{petId}` | Negative | Retrieve a pet using a non-numeric ID | Live API returned `404` |
| `PUT /pet` | Functional | Update an existing pet | Passed with `200` |
| `PUT /pet` | Edge | Update pet status to another valid value (`pending`) | Passed with `200` |
| `DELETE /pet/{petId}` | Functional | Delete an existing pet | Passed with `200`; follow-up `GET` returned `404` |
| `DELETE /pet/{petId}` | Negative | Delete using a non-numeric pet ID | Live API returned `404` |
| `DELETE /pet/{petId}` | Edge | Delete the same pet twice | Passed with `200` then `404` |
| `POST /store/order` | Functional | Place an order for an existing pet | Passed with `200` |
| `POST /store/order` | Negative | Place an order using a non-existent `petId` | Live API still accepted the order with `200` |

## Observations

- The API is public, so test data is shared with other users.
- Timestamp-based IDs are used to reduce collisions between runs.
- `GET /user/login` returned `200` even when query parameters were missing.
- `POST /store/order` accepted an order for a non-existent `petId`.
- Invalid pet IDs such as `not-a-number` returned `404`.
