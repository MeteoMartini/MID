import {useCallback,useState,type SetStateAction} from 'react';
import {nearestAvailableFrameIndex,type CompositeTimelineFrame} from './CompositeTimeline';

const boundedIndex=(value:number,count:number)=>Math.max(0,Math.min(value,Math.max(0,count-1)));
const selectedIndex=(frames:CompositeTimelineFrame[],liveFollow:boolean,liveIndex:number,time:number|undefined)=>!frames.length?0:liveFollow||time===undefined?boundedIndex(liveIndex,frames.length):nearestAvailableFrameIndex(frames,time);

// A source validity is stable across catalogue insertions; a numeric index is not.
// Resolve every render before publishing a selected frame to the parent layer.
export function useCompositeTimelineSelection(frames:CompositeTimelineFrame[],liveFollow:boolean,liveIndex:number){
 const [requestedTime,setRequestedTime]=useState<number|undefined>();
 const index=selectedIndex(frames,liveFollow,liveIndex,requestedTime);
 const selectIndex=useCallback((update:SetStateAction<number>)=>{
  setRequestedTime(current=>{
   const next=typeof update==='function'?update(selectedIndex(frames,liveFollow,liveIndex,current)):update;
   return Number.isSafeInteger(next)?frames[boundedIndex(next,frames.length)]?.time??current:current;
  });
 },[frames,liveFollow,liveIndex]);
 const selectTime=useCallback((time:number)=>{if(Number.isSafeInteger(time))setRequestedTime(time)},[]);
 const missing=!liveFollow&&requestedTime!==undefined&&!frames.some(frame=>frame.time===requestedTime);
 return {index,selectIndex,selectTime,requestedTime,missing};
}
