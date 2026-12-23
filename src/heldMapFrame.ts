import {useEffect,useState} from 'react';

/** One weather image with everything needed to place and label it. */
export type HeldMapFrame={key:string;url:string;bounds:[[number,number],[number,number]];time:number;label:string};

/** Same hand-over as the main map: the painted image stays until its successor
 * is painted. While `pending`, the predecessor may remain, but only together
 * with its own time and source (`held`). Without a running request it goes, so
 * an old image never stands in for missing data. */
export function useHeldMapFrame(next:HeldMapFrame|undefined,pending:boolean){
 const [painted,setPainted]=useState<HeldMapFrame>();
 const frame=next??(pending?painted:undefined),empty=!frame;
 useEffect(()=>{if(empty)setPainted(undefined)},[empty]);
 return {
  frame,
  current:Boolean(next&&painted?.key===next.key),
  held:frame&&painted&&painted.key!==next?.key?painted:undefined,
  acknowledge:setPainted
 };
}
