/** Operates only on the final exported PNG supplied by the studio print bake. */
export async function compressCommunityExport(blob:Blob):Promise<Blob>{
  const url=URL.createObjectURL(blob);
  try{
    const image=new Image();image.src=url;await image.decode();
    if(!image.naturalWidth||!image.naturalHeight)throw new Error("Ảnh chưa hoàn thiện.");
    const canvas=document.createElement("canvas");const scale=Math.min(1,1800/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Không thể chuẩn bị ảnh trên thiết bị này.");
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for(const quality of [.86,.76,.65,.5]){
      const output=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));
      if(output?.type==="image/webp"&&output.size<=2*1024*1024){canvas.width=canvas.height=1;return output;}
    }
    throw new Error("Trình duyệt chưa thể nén ảnh. Hãy thử lại bằng Safari/Chrome mới hơn.");
  }finally{URL.revokeObjectURL(url);}
}
