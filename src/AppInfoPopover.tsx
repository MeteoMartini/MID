import {useCallback,useId,useRef,useState,type ReactNode} from 'react';
import {Info} from 'lucide-react';
import {AppPortalPopover} from './AppPortalPopover';

export function AppInfoHint({label='Hinweis',children,width=360,className='',iconSize=14,trigger,showClose=true,popoverClassName='',touchTargetSize}:{label?:string;children:ReactNode;width?:number;className?:string;iconSize?:number;trigger?:ReactNode;showClose?:boolean;popoverClassName?:string;touchTargetSize?:number}){
 const buttonRef=useRef<HTMLButtonElement>(null),popoverId=useId(),[open,setOpen]=useState(false);
 const close=useCallback(()=>setOpen(false),[]);
 return <span className={`mode-info event-app-info${open?' open':''}${className?` ${className}`:''}`}><button ref={buttonRef} type="button" className={touchTargetSize&&!trigger?'sized-target':undefined} style={touchTargetSize?{width:touchTargetSize,height:touchTargetSize}:undefined} onClick={event=>{event.preventDefault();event.stopPropagation();setOpen(value=>!value)}} aria-expanded={open} aria-haspopup="dialog" aria-controls={open?popoverId:undefined} aria-label={label} title={label}>{trigger??<Info size={iconSize}/>}</button><AppPortalPopover anchorRef={buttonRef} open={open} onClose={close} id={popoverId} className={`mode-info-popover event-info-popover ${popoverClassName}`.trim()} width={width} role="dialog" ariaLabel={label}>{children}{showClose&&<button type="button" className="thunder-info-close" onClick={close} style={{minHeight:44}}>Schließen</button>}</AppPortalPopover></span>;
}
