import assert from "node:assert/strict";
import test from "node:test";
import { directRequestSchema, directTempKey, directUploadHeaders, isVerifiedDirectPng, signDirectTicket, verifyDirectTicket } from "@/lib/exports/direct-temp-export";
const secret = "test-secret-not-production";
const sample = { id: "7e885af1-8175-4f90-8467-f1642457a569", size: 7_500_000, expires: 10_000 };
test("7.5 MB PNG is accepted; zero, oversized or non-PNG cannot sign", () => {
  assert.equal(directRequestSchema.safeParse({ action: "prepare", size: 7_500_000, type: "image/png" }).success, true);
  for (const [size, type] of [[0, "image/png"], [12*1024*1024+1, "image/png"], [100, "text/html"]]) {
    assert.equal(directRequestSchema.safeParse({ action: "prepare", size, type }).success, false);
  }
});
test("ticket is scoped to one UUID and exact size; rejects forgery, expiry", () => {
  const ticket = signDirectTicket(sample, secret);
  assert.deepEqual(verifyDirectTicket(ticket, secret, 9000), sample);
  assert.equal(verifyDirectTicket(ticket, secret, 10000), null);
  assert.equal(verifyDirectTicket(ticket, "wrong", 9000), null);
  assert.equal(verifyDirectTicket(ticket + "x", secret, 9000), null);
  assert.equal(directTempKey(sample.id), "temp/" + sample.id + ".png");
  assert.equal(directUploadHeaders("test.png")["If-None-Match"], "*");
});
test("confirmation rejects wrong size, mime and non-PNG magic", () => {
  const bytes = Uint8Array.from([137,80,78,71,13,10,26,10]);
  const good = { contentType: "image/png", contentRange: "bytes 0-7/7500000", bytes };
  assert.equal(isVerifiedDirectPng(good, 7_500_000), true);
  assert.equal(isVerifiedDirectPng(good, 100), false);
  assert.equal(isVerifiedDirectPng({ ...good, contentType: "text/plain" }, 7_500_000), false);
  assert.equal(isVerifiedDirectPng({ ...good, bytes: Uint8Array.from([0,1,2]) }, 7_500_000), false);
});
