/** Built HTML, not an asset filename heuristic, defines startup-blocking CSS. */
// Built Vite HTML may contain valid unquoted attributes. Scan actual opening
// tags (not comments or raw-text contents), then tokenize complete attributes.
// This is a conservative static inventory, not a browser/network simulation.
function* linkAttributes(html){
 const tags=/<(?:!--[\s\S]*?--|\/?[a-z][\w:-]*(?=[\t\n\f\r />])(?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi;
 for(let match;(match=tags.exec(html));){
  const tag=match[0],name=tag.match(/^<([a-z][\w:-]*)(?=[\t\n\f\r />])/i)?.[1]?.toLowerCase();
  if(!name)continue;
  if(['script','style','title','textarea','noscript'].includes(name)){
   const end=new RegExp('</'+name+'[\\t\\n\\f\\r ]*>','gi');end.lastIndex=tags.lastIndex;
   if(!end.exec(html))throw Error('Unvollstaendiger HTML-Raw-Text: '+name);
   tags.lastIndex=end.lastIndex;continue;
  }
  if(name!=='link')continue;
  const a=new Map(),rest=tag.slice(5,-1);
  const token=/[\t\n\f\r ]*([^\t\n\f\r "'<>/=]+)(?:[\t\n\f\r ]*=[\t\n\f\r ]*(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r "'`=<>]+)))?/y;
  let offset=0;
  while(offset<rest.length){
   if(/^[\t\n\f\r ]*\/?[\t\n\f\r ]*$/.test(rest.slice(offset)))break;
   token.lastIndex=offset;const part=token.exec(rest);
   if(!part)throw Error('Nicht eindeutig auswertbare Link-Attribute im Produktions-HTML');
   const key=part[1].toLowerCase(),value=part[2]??part[3]??part[4]??'';
   if(a.has(key)&&(key==='rel'||key==='href'))throw Error('Doppelte Link-Attribute im Produktions-HTML: '+key);
   if(!a.has(key))a.set(key,value);
   offset=token.lastIndex;
  }
  yield a;
 }
}
export function initialCssAssetStats(html,assets){
 const byName=new Map(assets.filter(item=>item.extension==='.css').map(item=>[item.file.replaceAll('\\','/'),item]));
 const entries=[],seen=new Set();
 for(const attrs of linkAttributes(html)){
  const rel=attrs.get('rel')??'';
  // Character references could hide a stylesheet relation. Generated HTML
  // must use literal relations, not silently escape the budget parser.
  if(rel.includes('&'))throw Error('Nicht eindeutig auswertbares rel-Attribut im Produktions-HTML');
  if(!rel.toLowerCase().split(/[\t\n\f\r ]+/).includes('stylesheet'))continue;
  const url=attrs.get('href')?.trim();
  if(!url)throw new Error('Initiales Stylesheet ohne href im Produktions-HTML.');
  if(/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url))throw new Error('Externes oder eingebettetes Start-CSS liegt außerhalb des MID-Assetbudgets: '+url);
  if(/[\x00-\x20\x7f]/.test(url)||url.split(/[?#]/,1)[0].includes('&'))throw Error('Unsicherer initialer CSS-Pfad: '+url);
  // WHATWG URL parsing normalizes literal AND encoded dot segments first.
  // Validate the decoded input path before normalization to avoid accepting
  // disguised ../ traversals as legitimate startup CSS budget entries.
  let decodedInputPath;
  try{decodedInputPath=decodeURIComponent(url.split(/[?#]/,1)[0]);}
  catch{throw new Error('Ungültige Kodierung im initialen CSS-Pfad: '+url);}
  if(/%(?:2f|5c)/i.test(url)||decodedInputPath.includes('\\')||
    decodedInputPath.split('/').some((segment,index)=>segment==='..'||(segment==='.'&&index>0))){
   throw new Error('Unsicherer initialer CSS-Pfad: '+url);
  }
  const parsed=new URL(url,'https://mid-local.invalid/');
  if(parsed.origin!=='https://mid-local.invalid'||!parsed.pathname||url.startsWith('#'))throw Error('Unsicherer initialer CSS-Pfad: '+url);
  const name=decodeURIComponent(parsed.pathname).replace(/^\/+/,''),entry=byName.get(name);
  if(!entry)throw new Error('Initiales CSS-Asset fehlt im Produktionsbuild: '+name);
  if(seen.has(name))continue;
  seen.add(name);entries.push({file:name,bytes:entry.bytes,gzipBytes:entry.gzipBytes,brotliBytes:entry.brotliBytes});
 }
 if(!entries.length)throw new Error('Produktions-HTML enthält kein auswertbares initiales Stylesheet.');
 return {entries,bytes:entries.reduce((sum,item)=>sum+item.bytes,0),gzipBytes:entries.reduce((sum,item)=>sum+item.gzipBytes,0),brotliBytes:entries.reduce((sum,item)=>sum+item.brotliBytes,0)};
}
