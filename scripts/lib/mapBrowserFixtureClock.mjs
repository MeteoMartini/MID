// Keep page analysis and server model fixtures in the same UTC hour, even when
// the viewport matrix crosses a real hour. Wall time continues to advance.
export function mapBrowserFixtureClockOffset(runMs,hostNow){
 const hour=3600000;
 if(!Number.isSafeInteger(runMs)||runMs%hour!==0||!Number.isSafeInteger(hostNow))throw Error('Invalid map fixture clock');
 return runMs+hour+20*60000-hostNow;
}
// Self-contained so Playwright can serialize this function into each main case.
export function installMapBrowserFixtureClock(offset){
 const NativeDate=Date;
 window.Date=new Proxy(NativeDate,{
  construct(target,args){return Reflect.construct(target,args.length?args:[target.now()+offset])},
  apply(target){return new target(target.now()+offset).toString()},
  get(target,key,receiver){return key==='now'?()=>target.now()+offset:Reflect.get(target,key,receiver)}
 });
}
