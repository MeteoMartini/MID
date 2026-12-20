import {useId,type HTMLAttributes,type ReactNode} from 'react';
import {MidDisclosure} from '../UiPrimitives';
import {ChevronDown} from 'lucide-react';
import ui from './Workspace.module.css';

/** Presentation only. Callers retain canonical values, warnings and lifecycle state. */
export function WorkspaceSurface({children,className='',kind='content',...props}:HTMLAttributes<HTMLElement>&{kind?:'content'|'map'|'planner'|'evidence'|'export'}){
 return <section {...props} className={`${ui.surface} ${ui[kind]} ${className}`} data-mid-premium-workspace={kind}>{children}</section>;
}
export function WorkspaceHeader({eyebrow,title,description,actions,icon,className=''}:{eyebrow?:ReactNode;title:ReactNode;description?:ReactNode;actions?:ReactNode;icon?:ReactNode;className?:string}){
 return <header className={`${ui.heading} ${className}`}><div className={ui.headingCopy}>{eyebrow&&<small className={ui.eyebrow}>{eyebrow}</small>}<div className={ui.title}>{icon}<h2>{title}</h2></div>{description&&<div className={ui.description}>{description}</div>}</div>{actions&&<div className={ui.actions}>{actions}</div>}</header>;
}
export function WorkspaceMetric({label,value,detail,icon,children,className=''}:{label:ReactNode;value:ReactNode;detail?:ReactNode;icon?:ReactNode;children?:ReactNode;className?:string}){
 return <article className={`${ui.metric} ${className}`}><header>{icon}<small>{label}</small></header><strong className={ui.metricValue}>{value}</strong>{children}{detail&&<div className={ui.metricDetail}>{detail}</div>}</article>;
}
export function WorkspaceMetricGrid({children,className='',...props}:HTMLAttributes<HTMLElement>){return <section {...props} className={`${ui.metricGrid} ${className}`}>{children}</section>}
export function WorkspaceSource({children,className=''}:{children:ReactNode;className?:string}){return <footer className={`${ui.source} ${className}`}>{children}</footer>}
export function WorkspaceStatus({children,className='',...props}:HTMLAttributes<HTMLElement>){return <section role="status" aria-live="polite" {...props} className={`${ui.status} ${className}`}>{children}</section>}
/** Local, transient disclosure; no duplicate preference or event engine. */
export function WorkspaceDetail({title,children}:{title:string;children:ReactNode}){
 const id=useId();return <MidDisclosure className={ui.detail} summary={<><span>{title}</span><ChevronDown size={18} aria-hidden="true"/></>}><div id={id} className={ui.detailBody}>{children}</div></MidDisclosure>;
}
export function PeriodWorkspace({title,period,source,actions,children,className=''}:{title:ReactNode;period:ReactNode;source:ReactNode;actions?:ReactNode;children:ReactNode;className?:string}){
 return <WorkspaceSurface className={className}><WorkspaceHeader eyebrow={period} title={title} description={source} actions={actions}/>{children}</WorkspaceSurface>;
}
export function CurrentWeatherWorkspace({icon,main,facts,range,thread,nowcards,source}:{icon:ReactNode;main:ReactNode;facts:ReactNode;range:ReactNode;thread:ReactNode;nowcards:ReactNode;source:ReactNode}){
 return <section className={ui.current} data-mid-view="current" data-mid-current-workspace="true" aria-label="Aktuelles Wetter"><div className={ui.overview}><div className={ui.currentIcon}>{icon}</div><article className={ui.currentMain}>{main}</article><div className={ui.factGrid} aria-label="Aktuelle Wetterparameter">{facts}</div><div className={ui.dayRange}>{range}</div><div className={ui.threadSlot}>{thread}</div></div>{nowcards}<WorkspaceSource>{source}</WorkspaceSource></section>;
}
export {ui as workspaceStyles};
