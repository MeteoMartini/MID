import {useEffect,type RefObject} from 'react';

// Move labels, never their time marks or the five-minute data. Measure actual
// text so font enlargement, translated labels and narrow parents stay readable.
export function useRadarTickLayout(trackRef:RefObject<HTMLDivElement|null>,period:string){
 useEffect(()=>{
  const track=trackRef.current;
  if(!track)return;
  const labels=Array.from(track.querySelectorAll<HTMLElement>('.radar-nowcast-tick>b'));
  const layout=()=>{
   const bounds=track.getBoundingClientRect();
   if(!bounds.width)return;
   const boxes=labels.map(label=>{
    const tick=label.parentElement!.getBoundingClientRect(),width=label.getBoundingClientRect().width;
    const center=Math.max(width/2,Math.min(bounds.width-width/2,tick.left-bounds.left));
    label.style.setProperty('--radar-tick-label-offset',`${center-(tick.left-bounds.left)}px`);
    return {left:center-width/2,right:center+width/2};
   });
   let previousRight=-Infinity;
   labels.forEach((label,index)=>{
    const box=boxes[index],last=boxes.at(-1)!;
    const visible=index===0||index===labels.length-1||box.left>=previousRight+6&&box.right+6<=last.left;
    label.style.setProperty('--radar-tick-label-visibility',visible?'visible':'hidden');
    if(visible)previousRight=box.right;
   });
  };
  const observer=new ResizeObserver(layout);
  observer.observe(track);labels.forEach(label=>observer.observe(label));
  layout();void document.fonts.ready.then(()=>{if(track.isConnected)layout()});
  return()=>observer.disconnect();
 },[trackRef,period]);
}
