import assert from "node:assert/strict";
import { test } from "node:test";
import { authMessage, emailProblem, newPasswordProblems } from "./auth-messages.ts";

test("explains known problems and passes on the rest", () => {
  assert.match(authMessage({ code: "invalid_credentials", message: "Invalid login credentials" }), /do not match/);
  assert.match(authMessage({ name: "AuthSessionMissingError", message: "Auth session missing!" }), /no longer valid/);
  assert.equal(authMessage({ code: "toString", message: "Something new" }), "Something new");
  assert.equal(authMessage({ message: "Something new" }), "Something new");
});

test("finds missing and mistyped emails", () => {
  assert.equal(emailProblem(" ada@example.com "), "");
  for (const email of ["", " ", "ada", "ada@example", "a da@example.com"]) assert.ok(emailProblem(email), email);
});

test("checks a new password and its repetition, one problem at a time", () => {
  assert.deepEqual(newPasswordProblems("12345", ""), { password: "Use at least 6 characters.", repeated: "" });
  assert.deepEqual(newPasswordProblems("123456", "123457"), {
    password: "",
    repeated: "The two passwords are not the same.",
  });
  assert.deepEqual(newPasswordProblems("123456", "123456"), { password: "", repeated: "" });
});
