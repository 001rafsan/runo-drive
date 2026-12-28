// How large a photo is saved: name and the long side in pixels.
export const shotSizes=[['8K',7680],['4K',3840],['QHD',2560]]
// The canvas really got the size and the card had the memory for it.
export function sizeHeld(r,canvas,width){
  const gl=r.getContext()
  if(gl.isContextLost())return false
  let bad=false
  for(let i=0;i<8;i++){const e=gl.getError();if(!e)break;if(e===gl.OUT_OF_MEMORY)bad=true}
  return !bad&&Math.abs(canvas.width-width)<3&&gl.drawingBufferWidth===canvas.width&&gl.drawingBufferHeight===canvas.height
}
