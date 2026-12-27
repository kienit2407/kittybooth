import { Bodies, Body, Composite, Constraint, Engine, Sleeping, Vector, type IConstraintDefinition } from "matter-js";
import { boardPosition, defaultPose, displaySize, type StackPhotoSpec } from "./stack-geometry";
import { clamp, type StackLayout } from "./stack-state";

interface PhotoBody {
  body: Body;
  w: number;
  h: number;
  z: number;
  pin: Constraint | null;
}
const FRAME_MS = 1000 / 60;
const MAX_VELOCITY = 17;

export class StackPhysics {
  readonly engine = Engine.create({ enableSleeping: true, positionIterations: 8, constraintIterations: 6 });
  readonly photos = new Map<string, PhotoBody>();
  private walls: Body[] = [];
  private drag: { id: string; joint: Constraint } | null = null;
  private topZ = 0;

  constructor(readonly width: number, readonly height: number, specs: readonly StackPhotoSpec[], layout: StackLayout) {
    this.engine.gravity.x = 0;
    this.engine.gravity.y = 0;
    this.engine.gravity.scale = 0.00065;
    this.walls = [
      Bodies.rectangle(width / 2, -40, width + 200, 80, { isStatic: true }),
      Bodies.rectangle(width / 2, height + 40, width + 200, 80, { isStatic: true }),
      Bodies.rectangle(-40, height / 2, 80, height + 200, { isStatic: true }),
      Bodies.rectangle(width + 40, height / 2, 80, height + 200, { isStatic: true }),
    ];
    Composite.add(this.engine.world, this.walls);
    specs.forEach((spec, i) => {
      const pose = layout[spec.id] ?? defaultPose(i, specs.length, width);
      const size = displaySize(spec.ratio, width, height, specs.length);
      const pos = boardPosition(pose, size, width, height);
      const body = Bodies.rectangle(pos.x, pos.y, size.w, size.h, {
        angle: pose.angle, restitution: 0.38, friction: 0.17,
        frictionAir: 0.028, density: 0.0018, chamfer: { radius: 2 },
      });
      const photo: PhotoBody = { body, ...size, z: pose.z, pin: null };
      this.topZ = Math.max(this.topZ, pose.z);
      this.photos.set(spec.id, photo);
      Composite.add(this.engine.world, body);
      if (pose.pin) this.togglePin(spec.id);
    });
  }

  update() {
    // Matter's rigid-body integration uses a bounded, fixed 60 Hz step.
    for (const { body } of this.photos.values()) {
      const speed = Vector.magnitude(body.velocity);
      if (speed > MAX_VELOCITY) Body.setVelocity(body, Vector.mult(body.velocity, MAX_VELOCITY / speed));
      if (Math.abs(body.angularVelocity) > 0.14) Body.setAngularVelocity(body, clamp(body.angularVelocity, -0.14, 0.14));
    }
    Engine.update(this.engine, FRAME_MS);
  }

  private wake() {
    this.photos.forEach(({ body }) => Sleeping.set(body, false));
  }

  setGravity(x: number, y: number) {
    const gx = clamp(x, -1, 1), gy = clamp(y, -1, 1);
    if (Math.abs(this.engine.gravity.x - gx) + Math.abs(this.engine.gravity.y - gy) > 0.04) this.wake();
    this.engine.gravity.x = gx;
    this.engine.gravity.y = gy;
  }

  shuffle(strength = 1) {
    this.wake();
    this.photos.forEach(({ body, pin }) => {
      if (!pin) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (4 + Math.random() * 8) * strength;
        Body.setVelocity(body, { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed });
      }
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.13 * strength);
    });
  }

  raise(id: string) {
    const photo = this.photos.get(id);
    if (!photo) return;
    if (this.topZ > 10000) {
      const ordered = [...this.photos.values()].sort((a, b) => a.z - b.z);
      ordered.forEach((p, i) => { p.z = i + 1; });
      this.topZ = ordered.length;
    }
    photo.z = ++this.topZ;
  }

  togglePin(id: string) {
    const photo = this.photos.get(id);
    if (!photo) return false;
    const { body, h } = photo;
    Sleeping.set(body, false);
    if (photo.pin) {
      Composite.remove(this.engine.world, photo.pin);
      photo.pin = null;
      return false;
    }
    const offset = Vector.rotate({ x: 0, y: -h / 2 + 4 }, body.angle);
    const anchor = Vector.add(body.position, offset);
    // Matter uses a world-relative pointB at construction and rotates it with body.angle.
    photo.pin = Constraint.create({
      pointA: anchor, bodyB: body, pointB: offset,
      length: 0, stiffness: 0.98, damping: 0.15,
    });
    Body.setVelocity(body, { x: 0, y: 0 });
    Composite.add(this.engine.world, photo.pin);
    return true;
  }

  grab(id: string, point: Vector) {
    const photo = this.photos.get(id);
    if (!photo) return;
    this.endDrag();
    this.raise(id);
    Sleeping.set(photo.body, false);
    const opts: IConstraintDefinition = {
      pointA: point, bodyB: photo.body, pointB: Vector.sub(point, photo.body.position),
      length: 0, stiffness: 0.25, damping: 0.09,
    };
    const joint = Constraint.create(opts);
    this.drag = { id, joint };
    Composite.add(this.engine.world, joint);
  }

  move(point: Vector) {
    if (this.drag) this.drag.joint.pointA = {
      x: clamp(point.x, 0, this.width), y: clamp(point.y, 0, this.height),
    };
  }

  endDrag(velocity?: Vector) {
    if (!this.drag) return;
    const photo = this.photos.get(this.drag.id);
    Composite.remove(this.engine.world, this.drag.joint);
    if (photo && velocity && !photo.pin) {
      Body.setVelocity(photo.body, { x: clamp(velocity.x, -MAX_VELOCITY, MAX_VELOCITY), y: clamp(velocity.y, -MAX_VELOCITY, MAX_VELOCITY) });
    }
    this.drag = null;
  }

  nudge(id: string, x: number, y: number) {
    const p = this.photos.get(id);
    if (!p) return;
    Sleeping.set(p.body, false);
    if (p.pin) Body.setAngularVelocity(p.body, x * 0.035);
    else Body.setVelocity(p.body, { x: x * 4, y: y * 4 });
  }

  snapshot(): StackLayout {
    return Object.fromEntries([...this.photos].map(([id, p]) => [id, {
      x: Math.round(clamp(p.body.position.x / this.width, 0, 1) * 10000) / 10000,
      y: Math.round(clamp(p.body.position.y / this.height, 0, 1) * 10000) / 10000,
      angle: Math.round(Math.atan2(Math.sin(p.body.angle), Math.cos(p.body.angle)) * 10000) / 10000,
      z: p.z, pin: p.pin !== null,
    }]));
  }

  destroy() {
    Composite.clear(this.engine.world, false, true);
    Engine.clear(this.engine);
  }
}
