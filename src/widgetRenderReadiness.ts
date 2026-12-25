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
