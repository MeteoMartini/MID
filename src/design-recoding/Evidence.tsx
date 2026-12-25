import type {ReactNode} from 'react';
import s from './Evidence.module.css';

/** One frame for proof, status and source blocks: what it is, how to read it, current state. */
export function EvidenceSection({icon,title,description,status,aside,tone,className='',children}:{icon?:ReactNode;title:ReactNode;description?:ReactNode;status?:ReactNode;aside?:ReactNode;tone?:'good'|'limited';className?:string;children?:ReactNode}){
 return <section className={`${s.section} ${className}`} data-evidence="" data-tone={tone}>
  <header className={s.head}>{icon?<span className={s.icon} aria-hidden="true">{icon}</span>:null}<div><strong>{title}</strong>{description?<small>{description}</small>:null}</div>{status?<em>{status}</em>:null}{aside}</header>
  {children}
 </section>;
}

export type EvidenceFact={id?:string;label:ReactNode;on?:boolean};
export function EvidenceFacts({items,label}:{items:readonly EvidenceFact[];label?:string}){
 return <ul className={s.facts} aria-label={label}>{items.map((item,index)=><li key={item.id??index} data-on={item.on||undefined}>{item.label}</li>)}</ul>;
}

export type EvidenceValue={id:string;label:ReactNode;value:ReactNode;meta?:ReactNode;tone?:'watch'|'caution';/** Reading aid that must also be reachable without hover. */hint?:ReactNode;children?:ReactNode};
export function EvidenceValues({items,className=''}:{items:readonly EvidenceValue[];className?:string}){
 return <div className={`${s.values} ${className}`}>{items.map(item=><article key={item.id} data-tone={item.tone}><small>{item.label}</small><strong>{item.value}</strong>{item.meta?<span>{item.meta}</span>:null}{item.children}{item.hint?<details><summary>Einordnung</summary><p>{item.hint}</p></details>:null}</article>)}</div>;
}
