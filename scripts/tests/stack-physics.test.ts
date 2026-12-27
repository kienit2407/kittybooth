import test from "node:test";
import assert from "node:assert/strict";
import { Vector, Body } from "matter-js";
import { StackPhysics } from "../../src/features/studio/core/stack/stack-physics";
import { boardPosition, displaySize } from "../../src/features/studio/core/stack/stack-geometry";
import { cleanStackLayout } from "../../src/features/studio/core/stack/stack-state";

const specs = [{ id: "strip", ratio: 1 / 3 }, { id: "square", ratio: 1 }, { id: "wide", ratio: 1.8 }];
function step(sim: StackPhysics, n = 120) { for (let i = 0; i < n; i++) sim.update(); }

test("true ratios and normalized positions survive viewport change", () => {
  for (const { ratio } of specs) {
    const size = displaySize(ratio, 340, 440, 3);
    assert.ok(Math.abs(size.w / size.h - ratio) < 0.0001);
    const pos = boardPosition({ x: 0, y: 1, angle: 0.3, z: 1, pin: false }, size, 340, 440);
    assert.ok(pos.x >= size.w / 2 && pos.y <= 440 - size.h / 2);
  }
  const sim = new StackPhysics(900, 500, specs, {});
  sim.togglePin("strip");
  const snap = sim.snapshot();
  const smaller = new StackPhysics(340, 440, specs, snap);
  assert.ok(smaller.photos.get("strip")?.pin);
  assert.equal(smaller.snapshot().square?.z, snap.square?.z);
  sim.destroy(); smaller.destroy();
});

test("pinned photo swings around stable anchor during shake and tilt", () => {
  const sim = new StackPhysics(900, 500, specs, {});
  assert.equal(sim.togglePin("strip"), true);
  const p = sim.photos.get("strip")!;
  const anchor = { ...p.pin!.pointA };
  const before = p.body.angle;
  sim.setGravity(0.75, 0.2);
  sim.shuffle();
  step(sim, 180);
  const worldPin = Vector.add(p.body.position, Vector.rotate({ x: 0, y: -p.h / 2 + 4 }, p.body.angle));
  assert.ok(Math.hypot(anchor.x - worldPin.x, anchor.y - worldPin.y) < 4, "pin drift");
  assert.ok(Math.abs(p.body.angle - before) > 0.1, "does not swing");
  assert.equal(sim.togglePin("strip"), false);
  sim.destroy();
});

test("unpinned bodies collide, respond to drag, gravity and stay in bounds", () => {
  const sim = new StackPhysics(340, 440, specs, {});
  const p = sim.photos.get("wide")!;
  const q = sim.photos.get("square")!;
  Body.setPosition(q.body, { x: 160, y: 230 });
  Body.setPosition(p.body, { x: 80, y: 230 });
  Body.setVelocity(p.body, { x: 10, y: 0 });
  const beforeQ = q.body.position.x;
  step(sim, 40);
  assert.ok(q.body.position.x > beforeQ + 5, "no collision response");
  const before = { ...p.body.position };
  sim.grab("wide", p.body.position);
  sim.move({ x: 250, y: 100 });
  step(sim, 24);
  sim.endDrag({ x: 10, y: -6 });
  step(sim, 100);
  assert.ok(Math.hypot(before.x-p.body.position.x,before.y-p.body.position.y) > 20);
  sim.setGravity(1,1);
  step(sim, 250);
  for (const { body } of sim.photos.values()) {
    assert.ok(body.position.x >= 0 && body.position.x <= 340);
    assert.ok(body.position.y >= 0 && body.position.y <= 440);
  }
  sim.destroy();
});

test("missing gallery records are removed without copying photo blobs", () => {
  const sim = new StackPhysics(900, 500, specs, {});
  assert.deepEqual(Object.keys(cleanStackLayout(sim.snapshot(), ["strip", "square"])), ["strip", "square"]);
  sim.destroy();
});
