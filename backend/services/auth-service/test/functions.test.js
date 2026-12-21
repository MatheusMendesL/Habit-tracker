const test = require("node:test");
const assert = require("node:assert");
const { toPublicUser } = require("../src/utils/functions");

test("toPublicUser removes the password hash", () => {
  const user = { id: "1", name: "Ana", email: "ana@example.com", password: "$2b$10$hash" };
  const result = toPublicUser(user);
  assert.deepStrictEqual(result, { id: "1", name: "Ana", email: "ana@example.com" });
  assert.ok(!("password" in result));
  assert.strictEqual(user.password, "$2b$10$hash", "does not mutate the input");
});

test("toPublicUser handles missing users", () => {
  assert.strictEqual(toPublicUser(undefined), null);
});
