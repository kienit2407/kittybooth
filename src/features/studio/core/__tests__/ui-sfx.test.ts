import assert from "node:assert/strict";
import test from "node:test";
import {
  isSfxAudible,
  sfxKindForEvent,
  shouldPopForTarget,
  UiSfxEngine,
  UI_SFX_EVENT_MAP,
} from "../ui-sfx";

test("event -> sound kind mapping", () => {
  assert.equal(sfxKindForEvent("press"), "pop");
  assert.equal(sfxKindForEvent("tabSwitch"), "pop");
  assert.equal(sfxKindForEvent("select"), "pop");
  assert.equal(sfxKindForEvent("panelToggle"), "pop");
  assert.equal(sfxKindForEvent("enterBooth"), "meowSoft");
  assert.equal(sfxKindForEvent("printDone"), "printSuccess");
  assert.equal(Object.keys(UI_SFX_EVENT_MAP).length, 6);
});

test("mute makes sound inaudible", () => {
  assert.equal(isSfxAudible(true), false);
  assert.equal(isSfxAudible(false), true);
  assert.equal(isSfxAudible(false, false), false);
});

test("muted engine never creates an AudioContext; unmuted creates lazily", () => {
  let created = 0;
  const engine = new UiSfxEngine(() => {
    created += 1;
    return null;
  });
  assert.equal(created, 0);
  engine.setMuted(true);
  engine.play("pop");
  engine.playEvent("enterBooth");
  engine.playEvent("printDone");
  assert.equal(created, 0);
  engine.setMuted(false);
  engine.play("meowSoft");
  assert.equal(created, 1);
  engine.setMuted(true);
  assert.equal(engine.isMuted(), true);
});

test("pop target rules: buttons/tabs yes, sliders/disabled/opt-out no", () => {
  assert.equal(shouldPopForTarget({ tag: "button" }), true);
  assert.equal(shouldPopForTarget({ tag: "div", role: "tab" }), true);
  assert.equal(shouldPopForTarget({ tag: "input", inputType: "range" }), false);
  assert.equal(shouldPopForTarget({ tag: "span", role: "slider" }), false);
  assert.equal(shouldPopForTarget({ tag: "button", disabled: true }), false);
  assert.equal(shouldPopForTarget({ tag: "button", sfx: "off" }), false);
  assert.equal(shouldPopForTarget({ tag: "div" }), false);
});
