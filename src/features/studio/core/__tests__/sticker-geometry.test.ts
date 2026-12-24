import assert from "node:assert/strict";
import test from "node:test";
import { computeStickerDrawSize } from "../sticker-geometry";
import { drawStickerLayer } from "../canvas-decorations";

test("rectangular stickers preserve original proportions and selectable size follows scale", () => {
  const small = computeStickerDrawSize(880,2650,1,320,160);
  const large = computeStickerDrawSize(880,2650,2.6,320,160);
  assert.equal(small.width,176);
  assert.equal(small.height,88);
  assert.ok(Math.abs(large.width-457.6)<1e-6);
  assert.equal(large.width/large.height,2);
  assert.deepEqual(computeStickerDrawSize(880,2650,1,160,320),{width:88,height:176});
});
test("canvas renderer draws the same aspect ratio used by selection bounds", () => {
  let args: unknown[]=[];
  const ctx={save(){},restore(){},translate(){},rotate(){},drawImage(...a: unknown[]){args=a;}} as unknown as CanvasRenderingContext2D;
  const image={naturalWidth:320,naturalHeight:160} as HTMLImageElement;
  drawStickerLayer(ctx,880,2650,{id:"test",stickerId:1,name:"test",imageUrl:"test.png",x:.5,y:.5,scale:1,rotation:0,zIndex:1},image);
  assert.deepEqual(args.slice(1),[-88,-44,176,88]);
});
