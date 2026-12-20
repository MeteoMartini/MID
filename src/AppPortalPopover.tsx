import {createPortal} from 'react-dom';
import {appLayerFocusEligibleElement,tabCandidates,moveTab} from './appLayerFocusEligibility';
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent,type ReactNode,type RefObject} from 'react';

export type AppPortalAlign='start'|'center'|'end';
export type AppPortalRole='tooltip'|'dialog';

type PortalPosition={left:number;top:number;width:number;maxHeight:number;above:boolean};
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
type AppFocusLayer={layer:HTMLElement;trigger:HTMLElement|null};
const appFocusLayerStack:AppFocusLayer[]=[];
function appFocusableElements(layer:HTMLElement){return tabCandidates(layer)}
function appLayerIsTop(layer:HTMLElement|null){return Boolean(layer&&appFocusLayerStack[appFocusLayerStack.length-1]?.layer===layer)}
export function useAppLayerFocus(open:boolean,layerRef:RefObject<HTMLElement|null>,onClose:()=>void,enabled=true){
 const closeRef=useRef(onClose);closeRef.current=onClose;
 useEffect(()=>{if(!open||!enabled||typeof document==='undefined')return;const layer=layerRef.current;if(!layer)return;const trigger=document.activeElement instanceof HTMLElement?document.activeElement:null,record:AppFocusLayer={layer,trigger},previousTabIndex=layer.getAttribute('tabindex');appFocusLayerStack.push(record);const frame=window.requestAnimationFrame(()=>{if(!appLayerIsTop(layer))return;const alreadyFocused=document.activeElement instanceof HTMLElement&&layer.contains(document.activeElement)&&appLayerFocusEligibleElement(document.activeElement,true);if(alreadyFocused)return;const preferred=Array.from(layer.querySelectorAll<HTMLElement>('[autofocus],[data-mid-autofocus]'));for(const candidate of new Set([...preferred,...appFocusableElements(layer)])){if(!appLayerFocusEligibleElement(candidate,true))continue;candidate.focus({preventScroll:true});if(document.activeElement===candidate)return}if(!layer.hasAttribute('tabindex'))layer.setAttribute('tabindex','-1');layer.focus({preventScroll:true})}),keydown=(event:KeyboardEvent)=>{if(!appLayerIsTop(layer))return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeRef.current();return}if(event.key!=='Tab'||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;event.preventDefault();moveTab(layer,event.shiftKey)};document.addEventListener('keydown',keydown,true);return()=>{window.cancelAnimationFrame(frame);document.removeEventListener('keydown',keydown,true);const index=appFocusLayerStack.indexOf(record),wasTop=index===appFocusLayerStack.length-1;if(index>=0)appFocusLayerStack.splice(index,1);if(previousTabIndex===null)layer.removeAttribute('tabindex');else layer.setAttribute('tabindex',previousTabIndex);if(wasTop&&trigger?.isConnected)window.requestAnimationFrame(()=>{if(!trigger.isConnected)return;const active=document.activeElement;if(active===trigger)return;if(active===document.body||active===document.documentElement||layer.contains(active))trigger.focus({preventScroll:true})})}},[enabled,layerRef,open])
}


export function AppPortalPopover({anchorRef,open,onClose,className='',children,width=360,positionKey,align='center',role='tooltip',ariaLabel,id,swipeToDismiss=true,gap=8}:{anchorRef:RefObject<HTMLElement|null>;open:boolean;onClose:()=>void;className?:string;children:ReactNode;width?:number;positionKey?:unknown;align?:AppPortalAlign;role?:AppPortalRole;ariaLabel?:string;id?:string;swipeToDismiss?:boolean;gap?:number}){
 const layerRef=useRef<HTMLDivElement>(null),swipeRef=useRef<{pointerId:number;x:number;y:number}|null>(null),[position,setPosition]=useState<PortalPosition>({left:8,top:8,width:Math.min(width,360),maxHeight:620,above:false});
 useAppLayerFocus(open,layerRef,onClose,role==='dialog');
 useLayoutEffect(()=>{if(!open||typeof window==='undefined')return;let frame=0;const visualViewport=window.visualViewport,update=()=>{frame=0;const anchor=anchorRef.current;if(!anchor)return;const rect=anchor.getBoundingClientRect(),viewportLeft=visualViewport?.offsetLeft??0,viewportTop=visualViewport?.offsetTop??0,viewportWidth=visualViewport?.width??window.innerWidth,viewportHeight=Math.min(visualViewport?.height??window.innerHeight,window.innerHeight),edge=8,availableWidth=Math.max(160,viewportWidth-edge*2),actualWidth=Math.min(width,availableWidth),maxHeight=Math.max(120,viewportHeight-edge*2),height=Math.min(layerRef.current?.getBoundingClientRect().height??160,maxHeight),viewportRight=viewportLeft+viewportWidth,viewportBottom=viewportTop+viewportHeight;let left=align==='start'?rect.left:align==='end'?rect.right-actualWidth:rect.left+rect.width/2-actualWidth/2;left=clamp(left,viewportLeft+edge,Math.max(viewportLeft+edge,viewportRight-actualWidth-edge));let top=rect.bottom+gap,above=false;if(top+height>viewportBottom-edge&&rect.top-height-gap>=viewportTop+edge){top=rect.top-height-gap;above=true}top=clamp(top,viewportTop+edge,Math.max(viewportTop+edge,viewportBottom-height-edge));setPosition(current=>current.left===left&&current.top===top&&current.width===actualWidth&&current.maxHeight===maxHeight&&current.above===above?current:{left,top,width:actualWidth,maxHeight,above})},schedule=()=>{if(!frame)frame=window.requestAnimationFrame(update)},scrollOptions={capture:true,passive:true} as AddEventListenerOptions,resizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);schedule();if(layerRef.current)resizeObserver?.observe(layerRef.current);window.addEventListener('resize',schedule,{passive:true});window.addEventListener('scroll',schedule,scrollOptions);visualViewport?.addEventListener('resize',schedule,{passive:true});visualViewport?.addEventListener('scroll',schedule,{passive:true});return()=>{resizeObserver?.disconnect();if(frame)window.cancelAnimationFrame(frame);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,scrollOptions);visualViewport?.removeEventListener('resize',schedule);visualViewport?.removeEventListener('scroll',schedule)}},[align,anchorRef,gap,open,positionKey,width]);
 useEffect(()=>{if(!open)return;const dismiss=(event:PointerEvent)=>{const target=event.target as Node|null;if(!target||anchorRef.current?.contains(target)||layerRef.current?.contains(target))return;if(role==='dialog'&&!appLayerIsTop(layerRef.current))return;onClose()},escape=(event:KeyboardEvent)=>{if(role!=='dialog'&&event.key==='Escape')onClose()};document.addEventListener('pointerdown',dismiss,true);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',dismiss,true);document.removeEventListener('keydown',escape)}},[anchorRef,onClose,open,role]);
 if(!open||typeof document==='undefined')return null;
 const style={left:position.left,top:position.top,width:position.width,'--mid-popover-viewport-max-height':`${position.maxHeight}px`} as CSSProperties,pointerDown=(event:ReactPointerEvent<HTMLDivElement>)=>{if(!swipeToDismiss||event.pointerType!=='touch')return;swipeRef.current={pointerId:event.pointerId,x:event.clientX,y:event.clientY}},pointerUp=(event:ReactPointerEvent<HTMLDivElement>)=>{const start=swipeRef.current;swipeRef.current=null;if(!swipeToDismiss||!start||start.pointerId!==event.pointerId)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(dy>72&&Math.abs(dy)>Math.abs(dx)*1.35)onClose()};
 return createPortal(<div ref={layerRef} id={id} className={`${className} app-portal-popover${position.above?' above':''}`.trim()} role={role} aria-modal={role==='dialog'?true:undefined} aria-label={ariaLabel} style={style} onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={()=>{swipeRef.current=null}}>{children}</div>,document.body);
}

export function AppPortalPointTooltip({open,onClose,className='',children,x,y,width=320,ariaLabel,autoDismissMs=0}:{open:boolean;onClose:()=>void;className?:string;children:ReactNode;x:number;y:number;width?:number;ariaLabel?:string;autoDismissMs?:number}){
 const layerRef=useRef<HTMLDivElement>(null),[position,setPosition]=useState<PortalPosition>({left:8,top:8,width:Math.min(width,320),maxHeight:620,above:false});
 useLayoutEffect(()=>{if(!open||typeof window==='undefined')return;let frame=0;const visualViewport=window.visualViewport,update=()=>{frame=0;const viewportLeft=visualViewport?.offsetLeft??0,viewportTop=visualViewport?.offsetTop??0,viewportWidth=visualViewport?.width??window.innerWidth,viewportHeight=Math.min(visualViewport?.height??window.innerHeight,window.innerHeight),edge=10,availableWidth=Math.max(160,viewportWidth-edge*2),actualWidth=Math.min(width,availableWidth),maxHeight=Math.max(120,viewportHeight-edge*2),height=Math.min(layerRef.current?.getBoundingClientRect().height??160,maxHeight),viewportRight=viewportLeft+viewportWidth,viewportBottom=viewportTop+viewportHeight;let left=x-actualWidth/2,top=y+10,above=false;left=clamp(left,viewportLeft+edge,Math.max(viewportLeft+edge,viewportRight-actualWidth-edge));if(top+height>viewportBottom-edge&&y-height-10>=viewportTop+edge){top=y-height-10;above=true}top=clamp(top,viewportTop+edge,Math.max(viewportTop+edge,viewportBottom-height-edge));setPosition(current=>current.left===left&&current.top===top&&current.width===actualWidth&&current.maxHeight===maxHeight&&current.above===above?current:{left,top,width:actualWidth,maxHeight,above})},schedule=()=>{if(!frame)frame=window.requestAnimationFrame(update)},scrollOptions={capture:true,passive:true} as AddEventListenerOptions,resizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);schedule();if(layerRef.current)resizeObserver?.observe(layerRef.current);window.addEventListener('resize',schedule,{passive:true});window.addEventListener('scroll',schedule,scrollOptions);visualViewport?.addEventListener('resize',schedule,{passive:true});visualViewport?.addEventListener('scroll',schedule,{passive:true});return()=>{resizeObserver?.disconnect();if(frame)window.cancelAnimationFrame(frame);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,scrollOptions);visualViewport?.removeEventListener('resize',schedule);visualViewport?.removeEventListener('scroll',schedule)}},[open,width,x,y]);
 useLayoutEffect(()=>{if(!open)return;const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!event.defaultPrevented)onClose()};document.addEventListener('keydown',escape);const timeout=autoDismissMs>0?window.setTimeout(onClose,autoDismissMs):undefined;return()=>{document.removeEventListener('keydown',escape);if(timeout!==undefined)window.clearTimeout(timeout)}},[autoDismissMs,onClose,open,x,y]);
 if(!open||typeof document==='undefined')return null;
 const style={left:position.left,top:position.top,width:position.width,'--mid-popover-viewport-max-height':`${position.maxHeight}px`} as CSSProperties;
 return createPortal(<div ref={layerRef} className={`${className} app-portal-popover app-portal-point-tooltip${position.above?' above':' below'}`.trim()} role="tooltip" aria-label={ariaLabel} style={style}>{children}</div>,document.body);
}

/** Full-viewport portal for modal sheets. It shares the same outside-tap,
 * Escape and scroll-dismiss contract as anchored MID overlays. */
export function AppPortalFullscreen({open,onClose,className='',children,ariaLabel}:{open:boolean;onClose:()=>void;className?:string;children:ReactNode;ariaLabel?:string}){
 const layerRef=useRef<HTMLDivElement>(null),closeRef=useRef(onClose);closeRef.current=onClose;
 useAppLayerFocus(open,layerRef,onClose,true);
 useEffect(()=>{
  if(!open)return;
  const layer=layerRef.current;if(!layer)return;
  // A Tab-induced scroll may already have changed the parent position before
  // a nested modal opens, but its event is delivered only on the next frame.
  // Capture only the opener's ancestry inside pre-existing focus layers;
  // unchanged positions are not new external scrolling. Actual later movement,
  // unrelated external scroll, internal scroll and Escape retain their roles.
  const index=appFocusLayerStack.findIndex(record=>record.layer===layer);
  const ancestors=index>0?appFocusLayerStack.slice(0,index):[];
  const initialScroll=new Map<Element,{left:number;top:number}>();
  for(let target:Element|null=appFocusLayerStack[index]?.trigger??null;target&&ancestors.some(record=>record.layer.contains(target));target=target.parentElement)
   initialScroll.set(target,{left:target.scrollLeft,top:target.scrollTop});
  const closeOnScroll=(event:Event)=>{
   if(!appLayerIsTop(layer))return;
   if(event.target instanceof Node&&layer?.contains(event.target))return;
   if(event.target instanceof Element){
    const initial=initialScroll.get(event.target);
    if(initial&&initial.left===event.target.scrollLeft&&initial.top===event.target.scrollTop)return;
   }
   closeRef.current()
  };
  window.addEventListener('scroll',closeOnScroll,{capture:true,passive:true});
  return()=>window.removeEventListener('scroll',closeOnScroll,true)
 },[open]);
 if(!open||typeof document==='undefined')return null;
 return createPortal(<div ref={layerRef} className={className} role="presentation" aria-label={ariaLabel} onPointerDown={event=>{if(event.target===event.currentTarget&&appLayerIsTop(layerRef.current))onClose()}}>{children}</div>,document.body);
}
