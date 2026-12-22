import assert from "node:assert/strict";
import test from "node:test";
import { useStudioStore } from "../../hooks/useStudioStore";
import { canCommitCapture, runBoothSequence } from "../booth-sequence";
import type { StudioShot } from "../studio-types";

function booth() {
  useStudioStore.setState(useStudioStore.getInitialState(), true);
  const read = useStudioStore.getState;
  const calls: number[] = [];
  const controller = new AbortController();
  let id = 0;
  function add(slotIndex: number) {
    const shot: StudioShot = {
      slotIndex, id: String(++id), objectUrl: `blob:test-${id}`,
      source: "camera", blob: new Blob(), width: 640, height: 480,
      mirrored: false, createdAt: Date.now(),
    };
    read().commitShot(shot);
    return shot;
  }
  function run(auto = true, pause = async () => {}) {
    return runBoothSequence(read, async (slot) => {
      calls.push(slot);
      return add(slot);
    }, auto, controller.signal, pause);
  }
  return { read, calls, controller, add, run };
}

test("burst only fills gaps, including after a parallel upload", async () => {
  const { add, calls, read, run } = booth();
  const existing = add(1);
  await run(true, async () => { if (calls.length === 1) add(2); });
  assert.deepEqual(calls, [0, 3]);
  assert.equal(read().shots[1], existing);
  assert.equal(read().getFirstEmptySlotIndex(), null);
  await run();
  assert.deepEqual(calls, [0, 3]);
});

test("a single retake replaces only the selected slot and stops", async () => {
  const { add, calls, read, run } = booth();
  const shot = add(2);
  read().setRetakeSlotIndex(2);
  await run();
  assert.deepEqual(calls, [2]);
  assert.notEqual(read().shots[0]?.id, shot.id);
  assert.equal(read().retakeSlotIndex, null);
});

test("manual mode and timer off each stop after one photo", async () => {
  const { calls, read, run } = booth();
  await run(false);
  read().updateToolbar({ timerSeconds: 0 });
  await run();
  assert.deepEqual(calls, [0, 1]);
});

test("cancel between exposures keeps completed photos and permits resume", async () => {
  const { run, calls, controller, read, add } = booth();
  await run(true, async () => controller.abort());
  assert.deepEqual(calls, [0]);
  await runBoothSequence(read, async (slot) => add(slot), false, new AbortController().signal);
  assert.deepEqual(read().shots.map((s) => s.slotIndex), [0, 1]);
});

test("camera failure and a cancelled pending exposure do not schedule another countdown", async () => {
  const { read, calls, add, controller } = booth();
  await runBoothSequence(read, async (slot) => {
    calls.push(slot);
    return null;
  }, true, controller.signal);
  assert.deepEqual(calls, [0]);
  await runBoothSequence(read, async (slot) => {
    calls.push(slot);
    const shot = add(slot);
    controller.abort();
    return shot;
  }, true, controller.signal, async () => assert.fail("unexpected countdown"));
  assert.deepEqual(calls, [0, 0]);
});

test("a pending exposure cannot overwrite uploads, undo or a newer retake", () => {
  const { read, add } = booth();
  const empty = read();
  add(0);
  assert.equal(canCommitCapture(empty, read(), 0), false);
  assert.equal(canCommitCapture(read(), read(), 0), false);
  read().setRetakeSlotIndex(0);
  const retake = read();
  assert.equal(canCommitCapture(retake, read(), 0), true);
  add(0);
  read().setRetakeSlotIndex(0);
  assert.equal(canCommitCapture(retake, read(), 0), false);
});

test("layout and step changes invalidate pending shots and stop the burst", async () => {
  const { read, calls, run } = booth();
  const before = read();
  await run(true, async () => read().setLayoutPreset("2x2"));
  assert.deepEqual(calls, [0]);
  assert.equal(canCommitCapture(before, read(), 1), false);
  const next = read();
  read().setStudioStep("editor");
  assert.equal(canCommitCapture(next, read(), 1), false);
});

test("extra shots end at the actual target, including 2x3", async () => {
  const { read, calls, run } = booth();
  read().setLayoutPreset("2x3");
  read().setShootExtra(true);
  await run();
  assert.deepEqual(calls, [0, 1, 2, 3, 4, 5, 6, 7]);
});
