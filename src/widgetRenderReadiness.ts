/** A failed image/font must never produce a successful automated export. */
export async function waitForWidgetPaint(node: HTMLElement): Promise<void> {
 await document.fonts?.ready;
 if(document.fonts&&Array.from(document.fonts).some(font=>font.status==='error'))throw new Error('Widget-Schrift konnte nicht geladen werden.');
 await Promise.all(Array.from(node.querySelectorAll('img')).map(async image=>{
  if(!image.complete)await image.decode();
  if(!image.complete||image.naturalWidth===0)throw new Error('Widget-Bild konnte nicht geladen werden.');
 }));
 await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
 const bounds=node.getBoundingClientRect();
 if(!node.isConnected||bounds.width<100||bounds.height<100)throw new Error('Widget ist nicht sichtbar oder vollständig aufgebaut.');
}

/** The ensemble panel loads lazily: ready means its chart is drawn, not merely that data exists. */
export async function waitForEnsembleChart(node:HTMLElement,active:()=>boolean,timeoutMs=60000):Promise<void>{
 const deadline=performance.now()+timeoutMs;let unavailableSince=0;
 while(active()){
  // One render between request and loading state looks empty; only a lasting empty state is a failure.
  if(!node.querySelector('.ensemble-presentation-widget .ensemble-status:not(.loading)'))unavailableSince=0;
  else if(!unavailableSince)unavailableSince=performance.now();
  else if(performance.now()-unavailableSince>4000)throw new Error('Ensemble-Diagramm nicht verfügbar.');
  const chart=Array.from(node.querySelectorAll<SVGElement>('.ensemble-presentation-widget>.ensemble-chart-export svg')).some(svg=>svg.getBoundingClientRect().width>300&&svg.querySelector('path'));
  if(chart)return;
  if(performance.now()>deadline)throw new Error('Ensemble-Diagramm wurde nicht rechtzeitig aufgebaut.');
  await new Promise(resolve=>setTimeout(resolve,120));
 }
}

/** Automatische Exporte der Tagesansichten dürfen nicht vor der MID-Fusion als fertig gelten. */
export function widgetAwaitsFusion(urlExport: boolean, view: string, fusion: unknown, timedOut: boolean): boolean {
 return urlExport&&view!=='ensemble'&&fusion===null&&!timedOut;
}

/** Quellenzeile: Fusion nur nennen, wenn sie in den gezeigten Tagen wirkt (Schwelle wie applyForecastFusionDays). */
export function widgetSourceLabel(fusion: {active?: boolean; days?: {date: string; applied?: boolean; confidence?: number}[]}|null|undefined, days: {date: string}[], base: string): string {
 const fused=fusion?.active&&fusion.days?.some(row=>row.applied&&Number(row.confidence)>=48&&days.some(day=>day.date===row.date));
 return fused?`MID-Fusion · ${base}`:base;
}
