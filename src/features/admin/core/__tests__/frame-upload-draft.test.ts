import assert from "node:assert/strict";
import test from "node:test";
import { uploadFrameDraft, validateFrameFile, type FrameUploadDraft } from "../frame-upload-draft";
import type { PresignRequestInput } from "../api-client";

function draft(): FrameUploadDraft {
  return {
    file: new File([new Uint8Array([1, 2, 3])], "fixture.png", { type: "image/png" }),
    meta: { width: 640, height: 960, thumbnailBlob: new Blob(["thumbnail"], { type: "image/webp" }), thumbnailContentType: "image/webp" },
  };
}

function receipt(input: PresignRequestInput) {
  const key = input.prefix + input.filename;
  return { key, publicUrl: `https://fixture.invalid/${key}`, uploadUrl: `https://fixture.invalid/put/${key}`, expiresInSeconds: 300 };
}

test("selection draft is local and an explicit upload generates both receipts once", async () => {
  const value = draft();
  const calls: PresignRequestInput[] = [];
  const upload = async (_blob: Blob, input: PresignRequestInput) => { calls.push(input); return receipt(input); };
  assert.equal(validateFrameFile(value.file), null);
  assert.equal(calls.length, 0);
  const saved = await uploadFrameDraft(value, upload);
  assert.deepEqual(calls.map(({ prefix }) => prefix), ["frames/raw/", "frames/thumbs/"]);
  assert.equal(saved.raw.key, "frames/raw/fixture.png");
  assert.equal(saved.thumbnail.key, "frames/thumbs/fixture.webp");
  assert.deepEqual(await uploadFrameDraft(value, upload), saved);
  assert.equal(calls.length, 2);
});

test("a failed thumbnail stage can retry without re-uploading the original", async () => {
  const value = draft();
  const calls: string[] = [];
  let failOnce = true;
  const upload = async (_blob: Blob, input: PresignRequestInput) => {
    calls.push(input.prefix);
    if (input.prefix === "frames/thumbs/" && failOnce) { failOnce = false; throw new Error("fixture failure"); }
    return receipt(input);
  };
  await assert.rejects(uploadFrameDraft(value, upload), /fixture failure/);
  assert.equal(value.rawUploaded?.key, "frames/raw/fixture.png");
  assert.equal(value.thumbUploaded, undefined);
  await uploadFrameDraft(value, upload);
  assert.deepEqual(calls, ["frames/raw/", "frames/thumbs/", "frames/thumbs/"]);
});

test("PNG thumbnail fallback gets a PNG filename; invalid/empty selection is refused", async () => {
  const value = draft();
  value.meta.thumbnailContentType = "image/png";
  const saved = await uploadFrameDraft(value, async (_blob, input) => receipt(input));
  assert.equal(saved.thumbnail.key, "frames/thumbs/fixture.png");
  assert.ok(validateFrameFile(new File([], "empty.png", { type: "image/png" })));
  assert.ok(validateFrameFile(new File(["x"], "bad.jpg", { type: "image/jpeg" })));
});
