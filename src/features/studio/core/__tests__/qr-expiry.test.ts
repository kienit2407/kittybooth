import test from "node:test";
import assert from "node:assert/strict";
import { signQrDownload, verifyQrDownload, QR_CACHE_CONTROL } from "@/lib/exports/qr-download";
import { directUploadHeaders } from "@/lib/exports/direct-temp-export";
import { GET } from "@/app/api/v1/exports/temp/download/[token]/route";

const id = "7e885af1-8175-4f90-8467-f1642457a569";
const secret = "synthetic-qr-secret";
const created = new Date("2026-12-23T04:39:10Z");
const until = created.getTime() + 86400000;
const token = signQrDownload(id, created, secret);

test("24-hour QR cutoff does not depend on R2 deletion or a repeat request", () => {
  assert.equal(verifyQrDownload(token, secret, until - 60000)?.expiresIn, 60);
  assert.equal(verifyQrDownload(token, secret, until - 2000)?.expiresIn, 2);
  assert.equal(verifyQrDownload(token, secret, until - 1)?.expiresIn, 0);
  assert.equal(verifyQrDownload(token, secret, until)?.expiresIn, 0);
  assert.equal(verifyQrDownload(token, secret, until + 86400000)?.expiresIn, 0);
});

test("rejects changed expiry, ID, signature and invalid format", () => {
  const [key, expiry, sig] = token.split(".");
  assert.equal(verifyQrDownload(key + "." + (Number(expiry) + 60) + "." + sig, secret), null);
  assert.equal(verifyQrDownload(token.replace(id, "e8e882af-8175-4f90-8467-f1642457a569"), secret), null);
  assert.equal(verifyQrDownload(token, "other-secret"), null);
  assert.equal(verifyQrDownload("malformed", secret), null);
  assert.equal(directUploadHeaders("synthetic.png")["Cache-Control"], QR_CACHE_CONTROL);
});

test("HTTP route redirects to the PRIVATE bucket, denies expired/forged links and disables caching", async () => {
  const env = {
    R2_ACCOUNT_ID: "fakeaccount",
    R2_BUCKET_NAME: "public-kittybooth",
    R2_ACCESS_KEY_ID: "fakepublicaccess",
    R2_SECRET_ACCESS_KEY: "fakepublicsecret",
    R2_PUBLIC_URL: "https://example.r2.dev",
    R2_QR_BUCKET_NAME: "kittybooth-qr-private",
    R2_QR_ACCESS_KEY_ID: "fakeprivateaccess",
    R2_QR_SECRET_ACCESS_KEY: secret,
  };
  const previous = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  try {
    const invoke = (t: string) => GET(new Request("https://kittybooth.cv/qr"), { params: Promise.resolve({ token: t }) });
    const active = await invoke(signQrDownload(id, new Date(), secret));
    assert.equal(active.status, 302);
    assert.equal(active.headers.get("cache-control"), QR_CACHE_CONTROL);
    const location = new URL(active.headers.get("location")!);
    assert.match(location.hostname + location.pathname, /kittybooth-qr-private.*temp\//);
    assert.equal(location.searchParams.get("X-Amz-Expires"), "60");
    assert.equal(location.searchParams.get("X-Amz-Credential")?.split("/")[0], "fakeprivateaccess");
    const expired = await invoke(signQrDownload(id, new Date(Date.now() - 86400000), secret));
    assert.equal(expired.status, 410);
    assert.equal(expired.headers.get("location"), null);
    assert.equal(expired.headers.get("cache-control"), QR_CACHE_CONTROL);
    const forged = await invoke(token + "x");
    assert.equal(forged.status, 404);
    process.env.R2_QR_BUCKET_NAME = env.R2_BUCKET_NAME;
    assert.equal((await invoke(signQrDownload(id, new Date(), secret))).status, 503);
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
