"use client";

import { FilmSlot } from "../../components/capture/FilmSlot";
import { getLayoutPreset } from "../../core/studio-types";
import type { Booth } from "../../hooks/useCaptureBooth";

export function DesktopFilm({ booth }: { booth: Booth }) {
  const { frame, target, store } = booth;
  const count = frame?.slots.length || getLayoutPreset(store.layoutPreset).baseShotCount;
  const ratio = frame ? frame.canvasWidth / frame.canvasHeight : store.layoutPreset === "1x4" ? 1/3 : 0.74;
  return (
    <div className="desk-film-area">
      <div className="desk-film" style={{aspectRatio:ratio, width:"min(100%, calc((100cqh - " + (target > count ? 62 : 0) + "px) * " + ratio + "))"}}>
        {frame && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={frame.thumbnailUrl} alt={frame.name} className="pointer-events-none absolute inset-0 z-[1] size-full"/>
        )}
        {frame?.slots.length ? frame.slots.map((slot,i) => (
          <FilmSlot key={i} index={i} booth={booth} style={{
            position:"absolute", left:slot.x*100+"%", top:slot.y*100+"%",
            width:slot.w*100+"%", height:slot.h*100+"%", transform:"rotate("+slot.rotation+"deg)",
          }}/>
        )) : (
          <div className="grid h-full gap-2 p-2" style={{gridTemplateColumns:store.layoutPreset==="1x4"?"1fr":"1fr 1fr"}}>
            {Array.from({length:target},(_,i) => <FilmSlot key={i} index={i} booth={booth}/>)}
          </div>
        )}
      </div>
      {frame && target > count && <div className="desk-extra">
        {Array.from({length:target-count},(_,i) => <FilmSlot key={i} index={count+i} booth={booth}/>)}
      </div>}
    </div>
  );
}
