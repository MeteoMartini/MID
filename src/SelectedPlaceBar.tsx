import {MapPin} from 'lucide-react';
import {useLayoutEffect,useRef,type CSSProperties,type ReactNode} from 'react';
import s from './design-recoding/ContextBar.module.css';

// The same selected-place label is rendered in every non-map primary workspace.
// Allow arbitrarily long German city names and user aliases to wrap instead of
// expanding a flex/grid min-content track or silently dropping information.
const placeNameReflowStyle:CSSProperties={
 minWidth:0,maxWidth:'100%',whiteSpace:'normal',overflowWrap:'anywhere',
 wordBreak:'normal',textOverflow:'clip',
};

/** One sticky head: the place and, in the forecast workspace, its horizon switch.
 * Its measured height is the only offset for other sticky bars and scroll targets. */
export function SelectedPlaceBar({name,tracked=false,hidden=false,children}:{name:string;tracked?:boolean;hidden?:boolean;children?:ReactNode}){
 const visible=!hidden&&Boolean(name),barRef=useRef<HTMLDivElement>(null),sentinelRef=useRef<HTMLSpanElement>(null);
 useLayoutEffect(()=>{
  const bar=barRef.current,sentinel=sentinelRef.current,root=document.documentElement;
  if(!visible||!bar||!sentinel)return;
  const measure=()=>root.style.setProperty('--mid-context-bar',`${Math.ceil(bar.getBoundingClientRect().height)}px`);
  measure();
  const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);resize?.observe(bar);
  const safeTop=Math.ceil(Number.parseFloat(getComputedStyle(bar).top)||0);
  const scroll=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>bar.toggleAttribute('data-stuck',!entry.isIntersecting&&entry.boundingClientRect.top<=safeTop),{rootMargin:`${-safeTop-1}px 0px 0px 0px`});scroll?.observe(sentinel);
  return()=>{resize?.disconnect();scroll?.disconnect();root.style.removeProperty('--mid-context-bar')};
 },[visible]);
 if(!visible)return null;
 return <>
  <span ref={sentinelRef} className={s.sentinel} aria-hidden="true"/>
  <div ref={barRef} className={`selected-place-bar ${s.bar}`} data-has-tabs={children?true:undefined}>
   <div className={s.place} role="status" aria-label="Ausgewählter Ort">
    <MapPin size={16} aria-hidden="true"/>
    <strong title={name} style={placeNameReflowStyle}>{name}</strong>
    {tracked&&<span>Standort</span>}
   </div>
   {children}
  </div>
 </>;
}

export const horizonTabsClass=s.tabs,horizonLongLabelClass=s.long;
