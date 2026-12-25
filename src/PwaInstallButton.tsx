import styles from './design-recoding/Overlays.module.css';
import {useEffect,useMemo,useState} from 'react';
import {BadgeCheck,Download,MoreVertical,Share2,Smartphone,X} from 'lucide-react';
import {AppPortalFullscreen} from './AppPortalPopover';
import {isMidNativeRuntime} from './runtimePlatform';

type BeforeInstallPromptEvent=Event&{
 prompt:()=>Promise<void>;
 userChoice:Promise<{outcome:'accepted'|'dismissed';platform:string}>;
};

type NavigatorWithStandalone=Navigator&{standalone?:boolean};

const PWA_HINT_DISMISSED_KEY='mid:pwaInstallHintDismissed';

function runsStandalone(){
 if(typeof window==='undefined'||typeof navigator==='undefined')return false;
 return window.matchMedia?.('(display-mode: standalone)').matches===true||(navigator as NavigatorWithStandalone).standalone===true;
}
function isIosDevice(){return typeof navigator!=='undefined'&&/iphone|ipad|ipod/i.test(navigator.userAgent)}
function isAndroidDevice(){return typeof navigator!=='undefined'&&/android/i.test(navigator.userAgent)}
function storedHintDismissed(){try{return localStorage.getItem(PWA_HINT_DISMISSED_KEY)==='1'}catch{return false}}
function storeHintDismissed(){try{localStorage.setItem(PWA_HINT_DISMISSED_KEY,'1')}catch{}}

function BrowserPwaInstallButton({suppressTransientHint=false}:{suppressTransientHint?:boolean}){
 const[open,setOpen]=useState(false),[installPrompt,setInstallPrompt]=useState<BeforeInstallPromptEvent|null>(null),[installed,setInstalled]=useState(runsStandalone),[message,setMessage]=useState(''),[hintDismissed,setHintDismissed]=useState(storedHintDismissed),[hintReady,setHintReady]=useState(false);
 const ios=useMemo(isIosDevice,[]),android=useMemo(isAndroidDevice,[]);

 useEffect(()=>{
  const media=window.matchMedia?.('(display-mode: standalone)');
  const updateInstalled=()=>setInstalled(runsStandalone());
  const capture=(event:Event)=>{event.preventDefault();setInstallPrompt(event as BeforeInstallPromptEvent)};
  const markInstalled=()=>{setInstalled(true);setInstallPrompt(null);setMessage('MID wurde erfolgreich als App installiert.');setHintDismissed(true);storeHintDismissed()};
  window.addEventListener('beforeinstallprompt',capture);
  window.addEventListener('appinstalled',markInstalled);
  media?.addEventListener?.('change',updateInstalled);
  return()=>{
   window.removeEventListener('beforeinstallprompt',capture);
   window.removeEventListener('appinstalled',markInstalled);
   media?.removeEventListener?.('change',updateInstalled);
  };
 },[]);

 useEffect(()=>{
  if(installed){setHintDismissed(true);storeHintDismissed();return}
  if(hintDismissed)return;
  const timer=window.setTimeout(()=>setHintReady(true),1400);
  return()=>window.clearTimeout(timer);
 },[hintDismissed,installed]);

 useEffect(()=>{
  if(!open)return;
  const previous=document.body.style.overflow;
  document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous};
 },[open]);

 const dismissHint=()=>{setHintDismissed(true);setHintReady(false);storeHintDismissed()};
 const openDialog=()=>{setMessage('');setOpen(true);dismissHint()};
 const install=async()=>{
  if(!installPrompt)return;
  setMessage('');
  try{
   await installPrompt.prompt();
   const choice=await installPrompt.userChoice;
   setInstallPrompt(null);
   setMessage(choice.outcome==='accepted'?'Installation wurde bestätigt.':'Installation wurde abgebrochen. Du kannst sie später erneut über den Browser starten.');
   if(choice.outcome==='accepted')dismissHint();
  }catch{
   setInstallPrompt(null);
   setMessage('Der Installationsdialog konnte nicht geöffnet werden. Nutze bitte das Browsermenü.');
  }
 };
 const hintText=ios?'Als App nutzen: Teilen-Symbol → „Zum Home-Bildschirm“':installPrompt?'MID als App nutzen: App-Feld öffnen und installieren':android?'Als App nutzen: Browsermenü → „App installieren“':'MID als App nutzen: App-Feld in der Kopfleiste öffnen';

 return <>
  <button type="button" className={`header-install-button${installed?' installed':''}`} onClick={openDialog} aria-haspopup="dialog" aria-expanded={open} title={installed?'MID-App installiert':'MID als App nutzen'} aria-label={installed?'MID-App installiert':'MID als App nutzen'}>
   {installed?<BadgeCheck size={16}/>:<Smartphone size={16}/>}<span>App</span>
  </button>
  {hintReady&&!hintDismissed&&!installed&&!open&&!suppressTransientHint&&<aside className="pwa-install-hint" role="status" aria-label="Hinweis zur Installation als App">
   <button type="button" className="pwa-install-hint-main" onClick={openDialog} aria-label="Installationshinweise öffnen"><Download size={19}/><span>{hintText}</span></button>
   <button type="button" className="pwa-install-hint-close" onClick={dismissHint} aria-label="Installationshinweis dauerhaft schließen"><X size={18}/></button>
  </aside>}
  <AppPortalFullscreen open={open} onClose={()=>setOpen(false)} className={`pwa-install-backdrop ${styles.backdrop}`}>
   <section className={`pwa-install-dialog ${styles.sheet}`} role="dialog" aria-modal="true" aria-labelledby="pwa-install-title">
    <header><h2 id="pwa-install-title">MID als App nutzen</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Installationshinweis schließen"><X size={19}/></button></header>
    <div className={styles.body}>
     <p>MID öffnet sich im eigenen App-Fenster ohne normale Browserleiste und bleibt über das MID-Symbol schnell erreichbar.</p>
     <ul className={styles.facts}><li><BadgeCheck size={17}/>Eigenes MID-App-Symbol</li><li><BadgeCheck size={17}/>Vollbildnahe Darstellung</li><li><BadgeCheck size={17}/>Schneller Wiederaufruf</li></ul>
     {installed?<div className={styles.status}><BadgeCheck size={20}/><div><strong>MID ist bereits als App installiert.</strong><span>Du verwendest die installierte Web-App beziehungsweise hast sie bereits zum Home-Bildschirm hinzugefügt.</span></div></div>:installPrompt?<div className={styles.status}><button type="button" className={`primary ${styles.install}`} onClick={()=>void install()}><Download size={18}/>MID jetzt installieren</button></div>:ios?<div><strong>Installation auf iPhone oder iPad</strong><ol><li>Diese Seite in <b>Safari</b> öffnen.</li><li>Auf <Share2 size={16}/> <b>Teilen</b> tippen.</li><li><b>Zum Home-Bildschirm</b> beziehungsweise <b>Zu Home-Bildschirm hinzufügen</b> wählen.</li><li><b>Als Web-App öffnen</b> aktivieren und auf <b>Hinzufügen</b> tippen.</li></ol></div>:<div><strong>{android?'Installation auf Android':'Installation über den Browser'}</strong><ol><li>Das Browsermenü <MoreVertical size={16}/> öffnen.</li><li><b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b> wählen.</li><li>Die Installation bestätigen.</li></ol><small>Die genaue Bezeichnung hängt vom verwendeten Browser ab.</small></div>}
     {message&&<p role="status">{message}</p>}
     <small>Die Installation erfolgt ausschließlich über den Browser. Es wird kein App-Store benötigt und es werden keine zusätzlichen Berechtigungen vergeben.</small>
    </div>
   </section>
  </AppPortalFullscreen>
 </>;
}

export function PwaInstallButton({suppressTransientHint=false}:{suppressTransientHint?:boolean}={}){return isMidNativeRuntime()?null:<BrowserPwaInstallButton suppressTransientHint={suppressTransientHint}/>} 
