import {useId} from 'react';
import type {Experience} from './forecastModel';
import styles from './ExperienceSettings.module.css';

/** Controlled by the existing app profile; never creates a competing preference. */
export function ExperienceSettings({value, onChange}: {value: Experience; onChange: (next: Experience) => void}) {
  const name = useId();
  return <fieldset className={styles.root}>
    <legend>Detailgrad</legend>
    <p>Beide Ansichten bieten dieselbe hochwertige Gestaltung. Wähle, wie viele Informationen du sehen möchtest.</p>
    <div className={styles.options}>
      {([{id:'premium', title:'Kompakt', text:'Die wichtigsten Wetterinformationen auf einen Blick · Standard'}, {id:'pro', title:'Profi-Ansicht', text:'Mehr Parameter und Modellanalysen'}] as const).map(item =>
        <label key={item.id}><input type="radio" name={name} value={item.id} checked={value===item.id} onChange={()=>onChange(item.id)}/><span><strong>{item.title}</strong><small>{item.text}</small></span></label>
      )}
    </div>
  </fieldset>;
}
