import type {ReactNode} from 'react';
import {ChevronDown,ChevronRight} from 'lucide-react';
import styles from './WarningCard.module.css';

export type WarningOrigin='official'|'mid';

/** Opening line of the warnings page: state, count and the way to the outlook. No frame, so the warnings below stay the loudest element. */
export function WarningOverview({unavailable,icon,title,summary,action}:{unavailable:boolean;icon:ReactNode;title:string;summary:string;action:ReactNode}){
 return <header className={styles.overview} data-warning-overview="" data-state={unavailable?'unavailable':undefined}><span className={styles.icon} aria-hidden="true">{icon}</span><div><strong>{title}</strong><span>{summary}</span></div>{action}</header>;
}

/** Shared section frame. Origin is always written out; colour is never the only signal. */
export function WarningSection({origin,state='',icon,eyebrow,title,status,count,expanded,onToggle,className='',children}:{origin:WarningOrigin;state?:string;icon:ReactNode;eyebrow:string;title:string;status:ReactNode;count?:string;expanded?:boolean;onToggle?:()=>void;className?:string;children?:ReactNode}){
 const heading=<><span className={styles.icon} aria-hidden="true">{icon}</span><div><small>{eyebrow}</small><strong>{title}</strong><span>{status}</span></div>{count&&<em>{count}</em>}</>;
 return <section className={`${styles.section} ${className}`} data-origin={origin} data-state={state||undefined}>
  {onToggle?<button type="button" className={`${styles.head} hazards-responsive-summary`} onClick={onToggle} aria-expanded={expanded}>{heading}{expanded?<ChevronDown size={19} aria-hidden="true"/>:<ChevronRight size={19} aria-hidden="true"/>}</button>:<header className={styles.head}>{heading}</header>}
  {children}
 </section>;
}

/** One warning. Official cards carry the issued level; MID hints stay neutral so they cannot be read as an official level. */
export function WarningCard({id,origin,level='',badge,title,validity,validityHint,start,details,metric,kind,lowerIntensity=false,expanded,onToggle,children}:{id:string;origin:WarningOrigin;level?:string;badge:string;title:string;validity?:string;validityHint?:string;start?:string;details?:string;metric?:string;kind?:string;lowerIntensity?:boolean;expanded:boolean;onToggle:()=>void;children:ReactNode}){
 const official=origin==='official';
 return <article id={id} className={`${styles.card} ${official?'official-alert':'mid-hazard'}`} data-origin={origin} data-level={official?level:undefined} data-kind={kind} data-lower-intensity={lowerIntensity||undefined}>
  <button type="button" className={`${styles.toggle}${official?'':' hazard-toggle'}`} onClick={onToggle} aria-expanded={expanded}>
   <span className={styles.summary}>
    <small className={styles.badge}>{badge}</small>
    <span className={styles.title}><strong>{title}</strong>{metric&&<em>{metric}</em>}</span>
    {validity&&<time dateTime={start} title={validityHint}>{validity}</time>}
    {details&&<span>{details}</span>}
   </span>
   {expanded?<ChevronDown size={18} aria-hidden="true"/>:<ChevronRight size={18} aria-hidden="true"/>}
  </button>
  {expanded&&<div className={`${styles.body} ${official?'official-message':'hazard-body'}`}>{children}</div>}
 </article>;
}

export const warningListClass=styles.list,warningDayClass=styles.day;
