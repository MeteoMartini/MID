import {useEffect,useState} from 'react';
import {isSurroundingsCloudRunFresh} from './surroundingsCloudOriginalGuard';

/** One weather image with everything needed to place and label it. */
export type HeldMapFrame={key:string;url:string;bounds:[[number,number],[number,number]];time:number;label:string;modelId?:string;run?:string};

/** Same hand-over as the main map: the painted image stays until its successor
 * is painted. While `pending`, the predecessor may remain, but only together
 * with its own time and source (`held`). Without a running request it goes, so
 * an old image never stands in for missing data. */
export function useHeldMapFrame(next:HeldMapFrame|undefined,pending:boolean,now=Date.now()){
 const [painted,setPainted]=useState<HeldMapFrame>();
 const eligible=painted&&(!painted.modelId||Boolean(painted.run&&isSurroundingsCloudRunFresh(painted.modelId,painted.run,now)))?painted:undefined;
 const frame=next??(pending?eligible:undefined),empty=!frame;
 // Model run/source changes remount the renderer; its old texture is no longer visible.
 const held=eligible&&(!next||next.modelId===eligible.modelId&&next.run===eligible.run)&&eligible.key!==next?.key?eligible:undefined;
 useEffect(()=>{if(empty)setPainted(undefined)},[empty]);
 return {
  frame,
  current:Boolean(next&&painted?.key===next.key),
  held:frame?held:undefined,
  acknowledge:setPainted
 };
}
