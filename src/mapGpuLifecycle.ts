/** Keep GPU memory for the maps a person can see.
 *
 * The scrolling layout leaves every visited section mounted, each with its own
 * WebGL map. A map far outside the viewport therefore gives its renderer back
 * once another map is in use, and starts again before it scrolls into view.
 * Its surrounding panel (time, model, data, controls) stays mounted.
 * A single map is never released: there would be nothing to gain. */
export const MAP_RELEASE_MARGIN_PX=600;
export const MAP_RELEASE_DELAY_MS=5000;
type MapLifecycle={
 /** Give the renderer back. False keeps it, for example while it holds keyboard focus. */
 release:()=>boolean;
 resume:()=>void;
};
type Entry=MapLifecycle&{near:boolean;released:boolean;timer:ReturnType<typeof setTimeout>|undefined};
const entries=new Map<Element,Entry>();
let observer:IntersectionObserver|undefined;

function another(entry:Entry){return [...entries.values()].some(other=>other!==entry&&other.near&&!other.released)}
function evaluate(){
 for(const entry of entries.values()){
  if(entry.near||entry.released||!another(entry)){clearTimeout(entry.timer);entry.timer=undefined;continue}
  entry.timer??=setTimeout(()=>{entry.timer=undefined;if(!entry.near&&another(entry))entry.released=entry.release();if(!entry.released)evaluate()},MAP_RELEASE_DELAY_MS);
 }
}
export function observeMapLifecycle(element:Element,lifecycle:MapLifecycle):()=>void{
 // Without a visibility signal every map simply stays, as before.
 if(typeof IntersectionObserver==='undefined')return()=>{};
 observer??=new IntersectionObserver(changes=>{
  for(const change of changes){
   const entry=entries.get(change.target);if(!entry)continue;
   entry.near=change.isIntersecting;
   if(entry.near&&entry.released){entry.released=false;entry.resume()}
  }
  evaluate();
 },{rootMargin:`${MAP_RELEASE_MARGIN_PX}px 0px`});
 // Treated as visible until the observer reports, so a new map always starts.
 const entry:Entry={...lifecycle,near:true,released:false,timer:undefined};
 entries.set(element,entry);observer.observe(element);
 return()=>{
  clearTimeout(entry.timer);entries.delete(element);observer?.unobserve(element);
  if(!entries.size){observer?.disconnect();observer=undefined}
  evaluate();
 };
}
