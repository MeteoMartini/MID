import selection from './Selection.module.css'
import type {ReactNode} from 'react';
import {ChevronDown} from 'lucide-react';
import {MidDisclosure} from '../UiPrimitives';
import s from './Planner.module.css';

export {s as plannerStyles};
export type PlanTone='good'|'watch'|'caution'|'info';

/** Titled block for overviews and results. */
export function PlanSection({title,level=5,note,aside,children}:{title:ReactNode;level?:5|6;note?:ReactNode;aside?:ReactNode;children?:ReactNode}){
 const Title=level===6?'h6':'h5';
 return <section className={s.section}><header className={s.head}><div><Title>{title}</Title>{note?<small>{note}</small>:null}</div>{aside}</header>{children}</section>;
}
export function PlanTag({tone,children}:{tone?:PlanTone;children:ReactNode}){return <span className={s.tag} data-tone={tone}>{children}</span>}
export function PlanNotice({tone='info',icon,children}:{tone?:PlanTone;icon:ReactNode;children:ReactNode}){return <div className={s.notice} data-tone={tone}>{icon}<div>{children}</div></div>}
/** Secondary depth: closed by default, 44 px summary, one line that says what is inside. */
export function PlanDisclosure({icon,title,detail,defaultOpen,open,onOpenChange,children}:{icon?:ReactNode;title:ReactNode;detail?:ReactNode;defaultOpen?:boolean;open?:boolean;onOpenChange?:(open:boolean)=>void;children:ReactNode}){
 return <MidDisclosure className={`${s.disclosure} ${s.panel}`} defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange} summary={<>{icon}<span>{title}{detail?<small>{detail}</small>:null}</span><ChevronDown data-chevron="" size={18} aria-hidden="true"/></>}><div className={s.body}>{children}</div></MidDisclosure>;
}
/** Horizontally scrollable hours or days; reachable by keyboard. */
export function PlanStrip({label,children}:{label:string;children:ReactNode}){return <div className={s.strip} role="region" aria-label={label} tabIndex={0}>{children}</div>}

export type PlanOption<T extends string>={id:T;label:ReactNode;detail?:string;icon?:ReactNode};
export function PlanChoices<T extends string>({label,value,options,detailed=false,onChange}:{label:string;value:T;options:readonly PlanOption<T>[];detailed?:boolean;onChange:(value:T)=>void}){
 return <div className={s.choice}><span>{label}</span><div className={detailed?s.choices:selection.chips} role="group" aria-label={label}>{options.map(option=><button type="button" key={option.id} aria-pressed={option.id===value} title={detailed?undefined:option.detail} onClick={()=>onChange(option.id)}>{option.icon}<span>{option.label}{detailed&&option.detail?<small>{option.detail}</small>:null}</span></button>)}</div></div>;
}
