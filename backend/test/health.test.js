import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app/create-app.js";

test("health endpoint reports the backend service", async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/health`);
  const body = await response.json();
  assert.equal(body.service, "careercraft-backend");
  assert.ok([200, 503].includes(response.status));
  await new Promise((resolve) => server.close(resolve));
});
