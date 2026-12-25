import type {ReactNode} from 'react';
import s from './ModuleHead.module.css';

/** One head for every workspace module: eyebrow, title, one line of context, data state and actions. */
export function ModuleHead({eyebrow,title,titleHidden=false,level=3,description,note,aside,actions}:{
 eyebrow?:ReactNode;title:ReactNode;titleHidden?:boolean;level?:3|4;description?:ReactNode;note?:ReactNode;aside?:ReactNode;actions?:ReactNode;
}){
 const Title=level===4?'h4':'h3';
 return <header className={s.head} data-module-head="" data-level={level}>
  <div className={s.copy}>
   {eyebrow?<span className={s.eyebrow}>{eyebrow}</span>:null}
   <Title className={titleHidden?'sr-only':undefined}>{title}</Title>
   {description?<p>{description}</p>:null}
   {note?<small>{note}</small>:null}
  </div>
  {aside?<div className={s.aside}>{aside}</div>:null}
  {actions?<div className={s.actions}>{actions}</div>:null}
 </header>;
}

export type ModuleTab={id:string;label:ReactNode;detail?:ReactNode;disabled?:boolean;onSelect:()=>void};

/** One section switch for overview, input and detail areas of a workspace module. */
export function ModuleTabs({label,active,items}:{label:string;active:string;items:readonly ModuleTab[]}){
 return <nav className={s.tabs} aria-label={label} data-module-tabs="">
  {items.map(item=><button key={item.id} type="button" className={item.id===active?'active':undefined} aria-current={item.id===active?'true':undefined} disabled={item.disabled} onClick={item.onSelect}>
   <span>{item.label}</span>{item.detail?<small>{item.detail}</small>:null}
  </button>)}
 </nav>;
}
