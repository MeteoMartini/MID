/** Ein Formatierer kostet beim Erzeugen rund das Hundertfache einer Formatierung. Eine Vorhersageansicht erzeugte bei jedem
 * Tipp tausende gleiche. Formatierer sind unveränderlich, deshalb teilen sich gleiche Aufrufe appweit ein Exemplar.
 * Ohne ausdrückliche Zeitzone wird nicht geteilt: Dann gilt die Gerätezeitzone, und die kann sich auf Reisen ändern. */
export function shareFormatters<T extends typeof Intl.DateTimeFormat|typeof Intl.NumberFormat>(Native:T,shareable:(options:any)=>boolean):T{
 const known=new Map<string,object>();
 return new Proxy(Native,{construct(target,args:unknown[],newTarget){
  if(!shareable(args[1]))return Reflect.construct(target,args,newTarget);
  const key=JSON.stringify(args);let formatter=known.get(key);
  if(!formatter){formatter=Reflect.construct(target,args) as object;if(known.size>=300)known.clear();known.set(key,formatter)}
  return formatter;
 }});
}
Intl.DateTimeFormat=shareFormatters(Intl.DateTimeFormat,options=>typeof options?.timeZone==='string');
Intl.NumberFormat=shareFormatters(Intl.NumberFormat,()=>true);
