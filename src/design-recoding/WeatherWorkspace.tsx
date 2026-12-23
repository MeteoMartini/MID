import type {ComponentPropsWithoutRef,ReactNode} from 'react';
import {useId} from 'react';
import styles from './WeatherWorkspace.module.css';

type Props=Omit<ComponentPropsWithoutRef<'section'>,'title'>&{
 title:string;
 eyebrow?:string;
 description?:ReactNode;
 actions?:ReactNode;
 children:ReactNode;
 headingClassName?:string;
 headingLevel?:2|3;
 view?:string;
 layout?:'standard'|'current'|'metrics'|'shortTerm';
};

/** Shared presentation only. Consumers retain their data, warning and lifecycle authority. */
export function WeatherWorkspace({title,eyebrow,description,actions,children,className='',headingClassName='',headingLevel=2,view,layout='standard',...sectionProps}:Props){
 const headingId=useId();
 const Heading=headingLevel===3?'h3':'h2';
 return <section {...sectionProps} className={[styles.workspace,layout==='standard'?'':styles[layout],className].filter(Boolean).join(' ')} aria-labelledby={sectionProps['aria-labelledby']??(sectionProps['aria-label']?undefined:headingId)} data-mid-view={view} data-mid-design-workspace={layout}>
  <header className={[styles.heading,headingClassName].filter(Boolean).join(' ')}>
   <div>{eyebrow&&<p className={styles.eyebrow}>{eyebrow}</p>}<Heading id={headingId}>{title}</Heading>{description&&<p>{description}</p>}</div>
   {actions&&<div className={styles.actions}>{actions}</div>}
  </header>
  {children}
 </section>;
}
