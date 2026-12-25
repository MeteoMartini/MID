import{CloudOff,Monitor,RefreshCw}from'lucide-react';
import styles from'./ServiceNotice.module.css';

// Upstream texts are English and technical; the app's own German messages stay as they are.
const UPSTREAM=/overload|unavailable|exceeded|failed|timeout|HTTP \d|\bservice\b/i;

/** Shown while the point forecast is unavailable. Maps and official warnings use other sources. */
export default function ServiceNotice({message,retryLabel,onRetry,onOpenMaps}:{message:string;retryLabel:string;onRetry?:()=>void;onOpenMaps?:()=>void}){
 return <section className={styles.root} role="alert">
  <CloudOff size={24} aria-hidden="true"/><strong>Ortsprognose gerade nicht verfügbar</strong><p>{UPSTREAM.test(message)?'Der Wetterdienst ist überlastet oder antwortet nicht.':message} Radar, Karten und amtliche Warnungen nutzen eigene Quellen.</p>
  {(onRetry||onOpenMaps)&&<div className={styles.actions}>
   {onRetry&&<button type="button" onClick={onRetry}><RefreshCw size={16} aria-hidden="true"/>{retryLabel}</button>}
   {onOpenMaps&&<button type="button" onClick={onOpenMaps}><Monitor size={16} aria-hidden="true"/>Karten öffnen</button>}
  </div>}
 </section>;
}
