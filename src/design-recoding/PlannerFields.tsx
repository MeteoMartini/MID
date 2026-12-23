import type {FormEvent,ReactNode} from 'react';
import {MapPin,RefreshCw,Search} from 'lucide-react';
import type {Location} from '../weather';
import {formatDecimal} from '../format';
import s from './PlannerFields.module.css';

export function FieldGrid({children}:{children:ReactNode}){return <div className={s.grid}>{children}</div>}

/** Label, control, unit and hint for every planner input. */
export function Field({label,unit,hint,wide=false,children}:{label:ReactNode;unit?:ReactNode;hint?:ReactNode;wide?:boolean;children:ReactNode}){
 return <label className={s.field} data-wide={wide||undefined}><span>{label}</span>{unit?<div className={s.control}>{children}<b>{unit}</b></div>:children}{hint?<small>{hint}</small>:null}</label>;
}

/** Selected place plus the one place search used by the travel and event planners. */
export function PlaceField({caption,name,detail,actions,searchOpen=true,searchLabel,inputLabel,placeholder,resultsLabel,query,onQuery,onSearch,searching,error,results,onChoose,autoFocus=false}:{
 caption:ReactNode;name:ReactNode;detail:ReactNode;actions:ReactNode;searchOpen?:boolean;searchLabel:string;inputLabel:string;placeholder:string;resultsLabel:string;query:string;onQuery:(value:string)=>void;onSearch:(event:FormEvent)=>void;searching:boolean;error?:string;results:readonly Location[];onChoose:(location:Location)=>void;autoFocus?:boolean;
}){
 return <div className={s.place} data-place-field="">
  <div className={s.selected}><MapPin size={18} aria-hidden="true"/><div><small>{caption}</small><strong>{name}</strong><span>{detail}</span></div><div className={s.actions}>{actions}</div></div>
  {searchOpen?<>
   <form className={s.search} onSubmit={onSearch}>
    <label className={s.field}><span>{searchLabel}</span><div className={s.control}><Search size={16} aria-hidden="true"/><input type="search" inputMode="search" enterKeyHint="search" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" value={query} onChange={event=>onQuery(event.target.value)} placeholder={placeholder} aria-label={inputLabel} aria-busy={searching} autoFocus={autoFocus}/></div></label>
    <button type="submit" className="secondary" disabled={searching||query.trim().length<2}>{searching?<RefreshCw className="spin" size={16}/>:<Search size={16}/>} Suchen</button>
   </form>
   {error?<small className={s.error} role="alert">{error}</small>:null}
   {results.length?<div className={s.results} role="group" aria-label={resultsLabel}>{results.slice(0,8).map(location=><button type="button" key={`${location.id}:${location.latitude}:${location.longitude}`} onClick={()=>onChoose(location)}><MapPin size={16} aria-hidden="true"/><span><strong>{location.icao?`${location.icao} · ${location.name}`:location.name}</strong><small>{[location.poiCategory,location.admin1,location.country].filter(Boolean).join(' · ')||`${formatDecimal(location.latitude,2,2)}°, ${formatDecimal(location.longitude,2,2)}°`}</small></span></button>)}</div>:null}
  </>:null}
 </div>;
}
