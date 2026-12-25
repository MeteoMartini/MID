import {useEffect,useRef} from 'react';
import {FOREGROUND_NETWORK_READY_EVENT,backgroundNetworkStatus} from './backgroundNetwork';

/** Ein geöffneter Planer prüft überfällige Einträge sofort, nach dem sichtbaren Ortsabruf und bei der Rückkehr zur App. */
export function usePlannerAutoRefresh(refresh:()=>void){
 const latest=useRef(refresh);latest.current=refresh;
 useEffect(()=>{
  const run=()=>{if(document.visibilityState!=='hidden'&&navigator.onLine!==false&&!backgroundNetworkStatus().foregroundBusy)latest.current()};
  run();window.addEventListener(FOREGROUND_NETWORK_READY_EVENT,run);document.addEventListener('visibilitychange',run);
  return()=>{window.removeEventListener(FOREGROUND_NETWORK_READY_EVENT,run);document.removeEventListener('visibilitychange',run)};
 },[]);
}
