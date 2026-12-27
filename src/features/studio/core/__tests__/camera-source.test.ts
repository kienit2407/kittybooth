import test from "node:test";
import assert from "node:assert/strict";
import { listVideoSources, resolveCameraPreference } from "../camera-source";
import { requestCameraStream } from "../camera-stream";

test("enumeration keeps unique video inputs, not microphone or unknown IDs", () => {
  const devices = [
    {kind: "videoinput", deviceId: "webcam", label: "Laptop"},
    {kind: "audioinput", deviceId: "mic", label: "Microphone"},
    {kind: "videoinput", deviceId: "webcam", label: "Duplicate"},
    {kind: "videoinput", deviceId: "capture", label: "Capture Card"},
    {kind: "videoinput", deviceId: "", label: ""},
  ] as const;
  assert.deepEqual(listVideoSources(devices), [{deviceId:"webcam",label:"Laptop"},{deviceId:"capture",label:"Capture Card"}]);
});

test("preference repairs privacy-reset ID only by unique exact label", () => {
  const saved = { deviceId:"old", label:"Capture Card" };
  assert.equal(resolveCameraPreference(saved,[{deviceId:"new",label:"Capture Card"}]).deviceId,"new");
  assert.equal(resolveCameraPreference(saved,[{deviceId:"new",label:"Capture Card"},{deviceId:"other",label:"Capture Card"}]).deviceId,"old");
  assert.equal(resolveCameraPreference(saved,[{deviceId:"new",label:""}]).deviceId,"old");
  assert.equal(resolveCameraPreference(saved,null).deviceId,"old");
  assert.equal(resolveCameraPreference(saved,[{deviceId:"old",label:"Other"}]).deviceId,"old");
});

test("exact stream retries relaxed resolution but never defaults to another source or audio", async () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  let stopped = 0;
  const requests: MediaStreamConstraints[] = [];
  const track = { label:"Capture", readyState:"live", getSettings:()=>({deviceId:"usb", width:640, height:480}), stop:()=>stopped++ };
  const stream = {getVideoTracks:()=>[track],getTracks:()=>[track]};
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{mediaDevices:{getUserMedia:async (c:MediaStreamConstraints)=>{
    requests.push(c);
    if(requests.length===1) throw new DOMException("resolution","OverconstrainedError");
    return stream;
  }}}});
  try {
    const result = await requestCameraStream("user","usb");
    assert.equal(result.deviceId,"usb");
    assert.equal(result.width,640);
    assert.equal(requests.length,2);
    assert.ok(requests.every(c=>c.audio===false && typeof c.video==="object" &&
      typeof c.video.deviceId==="object" && "exact" in c.video.deviceId && c.video.deviceId.exact==="usb"));
    await assert.rejects(requestCameraStream("user","another"),{name:"NotFoundError"});
    assert.equal(stopped,1);
  } finally {
    if(old) Object.defineProperty(globalThis,"navigator",old);
    else Reflect.deleteProperty(globalThis,"navigator");
  }
});

test("cancel returns immediately even if getUserMedia never resolves", async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  let requests = 0;
  Object.defineProperty(globalThis, "navigator", {configurable:true, value:{mediaDevices:{
    getUserMedia: () => { requests++; return new Promise<MediaStream>(() => {}); },
  }}});
  try {
    const controller = new AbortController();
    const result = requestCameraStream("user", "usb", controller.signal);
    controller.abort(new DOMException("wait ended", "TimeoutError"));
    await assert.rejects(result, {name:"TimeoutError"});
    assert.equal(requests, 1);
  } finally {
    if (original) Object.defineProperty(globalThis, "navigator", original);
    else Reflect.deleteProperty(globalThis, "navigator");
  }
});

test("late stream is stopped after cancellation, and rejected stale request never retries", async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  let release!: (stream: MediaStream) => void;
  let reject!: (error: unknown) => void;
  let requests = 0;
  let stopped = 0;
  const track = {stop: () => stopped++};
  const stream = {getTracks: () => [track]} as unknown as MediaStream;
  Object.defineProperty(globalThis, "navigator", {configurable:true, value:{mediaDevices:{
    getUserMedia: () => {
      requests++;
      return new Promise<MediaStream>((ok, no) => { release = ok; reject = no; });
    },
  }}});
  try {
    const first = new AbortController();
    const late = requestCameraStream("user", "usb", first.signal);
    first.abort(new DOMException("cancelled", "AbortError"));
    await assert.rejects(late, {name:"AbortError"});
    release(stream);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(stopped, 1);

    const second = new AbortController();
    const stale = requestCameraStream("user", "usb", second.signal);
    second.abort(new DOMException("cancelled", "AbortError"));
    await assert.rejects(stale, {name:"AbortError"});
    reject(new DOMException("resolution", "OverconstrainedError"));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(requests, 2);
  } finally {
    if (original) Object.defineProperty(globalThis, "navigator", original);
    else Reflect.deleteProperty(globalThis, "navigator");
  }
});
