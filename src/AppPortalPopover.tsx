import {createPortal} from 'react-dom';
import {appLayerFocusEligibleElement,tabCandidates,moveTab} from './appLayerFocusEligibility';
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent,type ReactNode,type RefObject} from 'react';

export type AppPortalAlign='start'|'center'|'end';
export type AppPortalRole='tooltip'|'dialog';

type PortalPosition={left:number;top:number;width:number;maxHeight:number;above:boolean};
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
type AppFocusLayer={layer:HTMLElement;trigger:HTMLElement|null};
const appFocusLayerStack:AppFocusLayer[]=[];
let appFocusLayerRevision=0;
function appFocusableElements(layer:HTMLElement){return tabCandidates(layer)}
function appLayerIsTop(layer:HTMLElement|null){return Boolean(layer&&appFocusLayerStack[appFocusLayerStack.length-1]?.layer===layer)}
export function useAppLayerFocus(open:boolean,layerRef:RefObject<HTMLElement|null>,onClose:()=>void,enabled=true,openerRef?:RefObject<HTMLElement|null>,fallbackFocusRef?:RefObject<HTMLElement|null>){
 const closeRef=useRef(onClose);closeRef.current=onClose;
 useEffect(()=>{if(!open||!enabled||typeof document==='undefined')return;const layer=layerRef.current;if(!layer)return;const previousActive=document.activeElement instanceof HTMLElement?document.activeElement:null,opener=openerRef?.current,trigger=opener?.isConnected&&(opener.tabIndex>=0||opener.hasAttribute('tabindex')||opener.isContentEditable)&&appLayerFocusEligibleElement(opener,true)?opener:previousActive,record:AppFocusLayer={layer,trigger},previousTabIndex=layer.getAttribute('tabindex');appFocusLayerStack.push(record);appFocusLayerRevision++;const frame=window.requestAnimationFrame(()=>{if(!appLayerIsTop(layer))return;const alreadyFocused=document.activeElement instanceof HTMLElement&&layer.contains(document.activeElement)&&appLayerFocusEligibleElement(document.activeElement,true);if(alreadyFocused)return;const preferred=Array.from(layer.querySelectorAll<HTMLElement>('[autofocus],[data-mid-autofocus]'));for(const candidate of new Set([...preferred,...appFocusableElements(layer)])){if(!appLayerFocusEligibleElement(candidate,true))continue;candidate.focus({preventScroll:true});if(document.activeElement===candidate)return}if(!layer.hasAttribute('tabindex'))layer.setAttribute('tabindex','-1');layer.focus({preventScroll:true})}),keydown=(event:KeyboardEvent)=>{if(!appLayerIsTop(layer))return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeRef.current();return}if(event.key!=='Tab'||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;event.preventDefault();moveTab(layer,event.shiftKey)};document.addEventListener('keydown',keydown,true);return()=>{window.cancelAnimationFrame(frame);document.removeEventListener('keydown',keydown,true);const index=appFocusLayerStack.indexOf(record),wasTop=index===appFocusLayerStack.length-1;if(index>=0)appFocusLayerStack.splice(index,1);if(previousTabIndex===null)layer.removeAttribute('tabindex');else layer.setAttribute('tabindex',previousTabIndex);
// A stable opener ref may now point to a replacement DOM node. Resolve it at
// restoration time, but never override a newer layer or deliberately moved focus.
const remainingLayer=appFocusLayerStack.at(-1),restoreRevision=appFocusLayerRevision;
if(wasTop)window.requestAnimationFrame(()=>{
 if(appFocusLayerRevision!==restoreRevision||appFocusLayerStack.at(-1)!==remainingLayer)return;
 const active=document.activeElement;
 if(!(active===document.body||active===document.documentElement||layer.contains(active)))return;
 const currentOpener=openerRef?.current;
 for(const candidate of new Set([currentOpener,trigger,previousActive])){
  if(!candidate?.isConnected||candidate===document.body||candidate===document.documentElement||layer.contains(candidate)||(remainingLayer&&!remainingLayer.layer.contains(candidate)))continue;
  if(candidate===currentOpener&&!(candidate.tabIndex>=0||candidate.hasAttribute('tabindex')||candidate.isContentEditable))continue;
  if(!appLayerFocusEligibleElement(candidate,true))continue;
  candidate.focus({preventScroll:true});if(document.activeElement===candidate)return;
 }
 // A surviving parent dialog takes precedence over any app-level destination.
 if(remainingLayer?.layer.isConnected){
  const parent=remainingLayer.layer;
  for(const candidate of appFocusableElements(parent)){
   if(!candidate.isConnected||!parent.contains(candidate)||!appLayerFocusEligibleElement(candidate,true))continue;
   candidate.focus({preventScroll:true});if(document.activeElement===candidate)return;
  }
  if(!appLayerFocusEligibleElement(parent,true))return;
  if(!parent.hasAttribute('tabindex'))parent.setAttribute('tabindex','-1');
  parent.focus({preventScroll:true});
 }
 // Transient openers can disappear in the same commit that opens this layer.
 // Resolve the owner's logical destination only now, after all real openers.
 // Allow native focus scrolling here: this different target may be offscreen.
 const fallback=fallbackFocusRef?.current;
 if(!remainingLayer&&fallback?.isConnected&&fallback!==document.body&&fallback!==document.documentElement&&!layer.contains(fallback)&&(fallback.tabIndex>=0||fallback.hasAttribute('tabindex')||fallback.isContentEditable)&&appLayerFocusEligibleElement(fallback,true))fallback.focus();
})
}},[enabled,layerRef,open,openerRef,fallbackFocusRef])
}


export function AppPortalPopover({anchorRef,open,onClose,className='',children,width=360,positionKey,align='center',role='tooltip',ariaLabel,id,swipeToDismiss=true,gap=8}:{anchorRef:RefObject<HTMLElement|null>;open:boolean;onClose:()=>void;className?:string;children:ReactNode;width?:number;positionKey?:unknown;align?:AppPortalAlign;role?:AppPortalRole;ariaLabel?:string;id?:string;swipeToDismiss?:boolean;gap?:number}){
 const layerRef=useRef<HTMLDivElement>(null),swipeRef=useRef<{pointerId:number;x:number;y:number}|null>(null),[position,setPosition]=useState<PortalPosition>({left:8,top:8,width:Math.min(width,360),maxHeight:620,above:false});
 const refreshAnchorRef=useRef<(()=>void)|null>(null);
 useAppLayerFocus(open,layerRef,onClose,role==='dialog',anchorRef);
 // A gesture belongs to the current layer session, never to a reopened or replaced detail.
 useLayoutEffect(()=>{swipeRef.current=null;return()=>{swipeRef.current=null}},[open,swipeToDismiss,positionKey]);
 useLayoutEffect(()=>{if(!open||typeof window==='undefined')return;let frame=0;let observedAnchor:HTMLElement|null=null;let movementObserver:IntersectionObserver|null=null,movementAnchor:HTMLElement|null=null,movementKey='',movementRect:DOMRect|null=null;
 // Track layout shifts of a visible anchor without sampling geometry on idle frames.
 const trackMovement=(anchor:HTMLElement,rect:DOMRect)=>{
  if(typeof IntersectionObserver==='undefined')return;
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  if(rect.width<=0||rect.height<=0||vw<=0||vh<=0){
   movementObserver?.disconnect();movementObserver=null;movementAnchor=null;movementKey='';movementRect=null;return;
  }
  // Use the layout viewport for the observer; placement still uses visualViewport.
  // Round outward to avoid fractional-pixel threshold churn.
  const inside=rect.left>=0&&rect.top>=0&&rect.right<=vw&&rect.bottom<=vh;
  const rootMargin=inside?[-Math.floor(rect.top),-Math.floor(vw-rect.right),-Math.floor(vh-rect.bottom),-Math.floor(rect.left)].map(v=>`${v}px`).join(' '):'0px';
  // Reuse an observer while its actual configuration is unchanged. The latest
  // positioned rect, not the creation-time rect, is the comparison baseline.
  const key=[rootMargin,vw,vh].join('|');movementRect=rect;
  if(movementAnchor===anchor&&movementKey===key&&movementObserver)return;
  movementObserver?.disconnect();movementObserver=null;movementAnchor=anchor;movementKey=key;
  const observer=new IntersectionObserver(entries=>{
   if(movementObserver!==observer)return;
   const entry=entries.at(-1);if(!entry)return;
   const next=entry.boundingClientRect;
   const last=movementRect;
   if(last&&(next.left!==last.left||next.top!==last.top||next.right!==last.right||next.bottom!==last.bottom))schedule();
  },{rootMargin,threshold:[0,1]});
  movementObserver=observer;observer.observe(anchor);
 };
const visualViewport=window.visualViewport,update=()=>{frame=0;const anchor=anchorRef.current;
 if(anchor!==observedAnchor){
  if(observedAnchor)resizeObserver?.unobserve(observedAnchor);
  movementObserver?.disconnect();movementObserver=null;movementAnchor=null;movementKey='';movementRect=null;
  observedAnchor=anchor;if(anchor)resizeObserver?.observe(anchor,{box:'border-box'});
 }
 if(!anchor)return;const rect=anchor.getBoundingClientRect();trackMovement(anchor,rect);const viewportLeft=visualViewport?.offsetLeft??0,viewportTop=visualViewport?.offsetTop??0,viewportWidth=visualViewport?.width??window.innerWidth,viewportHeight=Math.min(visualViewport?.height??window.innerHeight,window.innerHeight),edge=Math.min(8,viewportWidth/4,viewportHeight/4),availableWidth=Math.max(0,viewportWidth-edge*2),actualWidth=Math.min(width,availableWidth),maxHeight=Math.max(0,viewportHeight-edge*2),height=Math.min(layerRef.current?.getBoundingClientRect().height??160,maxHeight),viewportRight=viewportLeft+viewportWidth,viewportBottom=viewportTop+viewportHeight;let left=align==='start'?rect.left:align==='end'?rect.right-actualWidth:rect.left+rect.width/2-actualWidth/2;left=clamp(left,viewportLeft+edge,Math.max(viewportLeft+edge,viewportRight-actualWidth-edge));let top=rect.bottom+gap,above=false;if(top+height>viewportBottom-edge&&rect.top-height-gap>=viewportTop+edge){top=rect.top-height-gap;above=true}top=clamp(top,viewportTop+edge,Math.max(viewportTop+edge,viewportBottom-height-edge));setPosition(current=>current.left===left&&current.top===top&&current.width===actualWidth&&current.maxHeight===maxHeight&&current.above===above?current:{left,top,width:actualWidth,maxHeight,above})},schedule=()=>{if(!frame)frame=window.requestAnimationFrame(update)},scrollOptions={capture:true,passive:true} as AddEventListenerOptions,resizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);schedule();if(layerRef.current)resizeObserver?.observe(layerRef.current);refreshAnchorRef.current=()=>{if(anchorRef.current!==observedAnchor)schedule()};window.addEventListener('resize',schedule,{passive:true});window.addEventListener('scroll',schedule,scrollOptions);visualViewport?.addEventListener('resize',schedule,{passive:true});visualViewport?.addEventListener('scroll',schedule,{passive:true});return()=>{refreshAnchorRef.current=null;movementObserver?.disconnect();movementObserver=null;movementRect=null;resizeObserver?.disconnect();if(frame)window.cancelAnimationFrame(frame);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,scrollOptions);visualViewport?.removeEventListener('resize',schedule);visualViewport?.removeEventListener('scroll',schedule)}},[align,anchorRef,gap,open,positionKey,width]);
 // A committed replacement may retain the same ref object. Rebind only on identity change.
 useLayoutEffect(()=>{refreshAnchorRef.current?.()});
 useEffect(()=>{if(!open)return;const dismiss=(event:PointerEvent)=>{const target=event.target as Node|null;if(!target||anchorRef.current?.contains(target)||layerRef.current?.contains(target))return;if(role==='dialog'&&!appLayerIsTop(layerRef.current))return;onClose()},escape=(event:KeyboardEvent)=>{if(role!=='dialog'&&event.key==='Escape')onClose()};document.addEventListener('pointerdown',dismiss,true);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',dismiss,true);document.removeEventListener('keydown',escape)}},[anchorRef,onClose,open,role]);
 if(!open||typeof document==='undefined')return null;
 const style={left:position.left,top:position.top,width:position.width,'--mid-popover-viewport-max-height':`${position.maxHeight}px`} as CSSProperties,pointerDown=(event:ReactPointerEvent<HTMLDivElement>)=>{if(event.pointerType!=='touch')return;swipeRef.current=null;if(!swipeToDismiss||!event.isPrimary||(role==='dialog'&&!appLayerIsTop(event.currentTarget)))return;const layer=event.currentTarget,target=event.target;if(!(target instanceof Element)||!layer.contains(target))return;for(let el:Element|null=target;el;el=el.parentElement){if(el!==layer&&el.matches('button,a[href],input,select,textarea,summary,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="slider"],[role="switch"],[role="checkbox"],[role="radio"],[role="tab"],[role="combobox"],[role="menuitem"],[role="option"],[draggable="true"],[tabindex]'))return;const css=window.getComputedStyle(el);if((/^(auto|scroll|overlay)$/.test(css.overflowY)&&el.scrollHeight>el.clientHeight+1)||(/^(auto|scroll|overlay)$/.test(css.overflowX)&&el.scrollWidth>el.clientWidth+1))return;if(el===layer)break}swipeRef.current={pointerId:event.pointerId,x:event.clientX,y:event.clientY}},pointerUp=(event:ReactPointerEvent<HTMLDivElement>)=>{const start=swipeRef.current;if(!start||start.pointerId!==event.pointerId)return;swipeRef.current=null;if(!swipeToDismiss||event.pointerType!=='touch'||!event.isPrimary||(role==='dialog'&&!appLayerIsTop(event.currentTarget))||!(event.target instanceof Element)||!event.currentTarget.contains(event.target))return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(dy>72&&Math.abs(dy)>Math.abs(dx)*1.35)onClose()},cancelSwipe=(event:ReactPointerEvent<HTMLDivElement>)=>{if(swipeRef.current?.pointerId===event.pointerId)swipeRef.current=null};
 return createPortal(<div ref={layerRef} id={id} className={`${className} app-portal-popover${position.above?' above':''}`.trim()} role={role} aria-modal={role==='dialog'?true:undefined} aria-label={ariaLabel} style={style} onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={cancelSwipe} onLostPointerCapture={cancelSwipe}>{children}</div>,document.body);
}

export function AppPortalPointTooltip({open,onClose,className='',children,x,y,width=320,ariaLabel,autoDismissMs=0}:{open:boolean;onClose:()=>void;className?:string;children:ReactNode;x:number;y:number;width?:number;ariaLabel?:string;autoDismissMs?:number}){
 const layerRef=useRef<HTMLDivElement>(null),[position,setPosition]=useState<PortalPosition>({left:8,top:8,width:Math.min(width,320),maxHeight:620,above:false});
 useLayoutEffect(()=>{if(!open||typeof window==='undefined')return;let frame=0;const visualViewport=window.visualViewport,update=()=>{frame=0;const viewportLeft=visualViewport?.offsetLeft??0,viewportTop=visualViewport?.offsetTop??0,viewportWidth=visualViewport?.width??window.innerWidth,viewportHeight=Math.min(visualViewport?.height??window.innerHeight,window.innerHeight),edge=Math.min(10,viewportWidth/4,viewportHeight/4),availableWidth=Math.max(0,viewportWidth-edge*2),actualWidth=Math.min(width,availableWidth),maxHeight=Math.max(0,viewportHeight-edge*2),height=Math.min(layerRef.current?.getBoundingClientRect().height??160,maxHeight),viewportRight=viewportLeft+viewportWidth,viewportBottom=viewportTop+viewportHeight;let left=x-actualWidth/2,top=y+10,above=false;left=clamp(left,viewportLeft+edge,Math.max(viewportLeft+edge,viewportRight-actualWidth-edge));if(top+height>viewportBottom-edge&&y-height-10>=viewportTop+edge){top=y-height-10;above=true}top=clamp(top,viewportTop+edge,Math.max(viewportTop+edge,viewportBottom-height-edge));setPosition(current=>current.left===left&&current.top===top&&current.width===actualWidth&&current.maxHeight===maxHeight&&current.above===above?current:{left,top,width:actualWidth,maxHeight,above})},schedule=()=>{if(!frame)frame=window.requestAnimationFrame(update)},scrollOptions={capture:true,passive:true} as AddEventListenerOptions,resizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(schedule);schedule();if(layerRef.current)resizeObserver?.observe(layerRef.current);window.addEventListener('resize',schedule,{passive:true});window.addEventListener('scroll',schedule,scrollOptions);visualViewport?.addEventListener('resize',schedule,{passive:true});visualViewport?.addEventListener('scroll',schedule,{passive:true});return()=>{resizeObserver?.disconnect();if(frame)window.cancelAnimationFrame(frame);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,scrollOptions);visualViewport?.removeEventListener('resize',schedule);visualViewport?.removeEventListener('scroll',schedule)}},[open,width,x,y]);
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
