import {useState,type ReactNode} from 'react';

type MidDisclosureProps={
 className?:string;
 summary:ReactNode;
 children:ReactNode;
 defaultOpen?:boolean;/** Pass both to keep the state in a stored display preference. */open?:boolean;onOpenChange?:(open:boolean)=>void;
};

export function MidDisclosure({className='',summary,children,defaultOpen=false,open:controlled,onOpenChange}:MidDisclosureProps){
 const[local,setLocal]=useState(defaultOpen),open=controlled??local,setOpen=onOpenChange??setLocal;
 return <details className={className} open={open} onToggle={event=>setOpen(event.currentTarget.open)} data-mid-ui="disclosure"><summary>{summary}</summary>{children}</details>;
}
