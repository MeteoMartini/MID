/** Shared metadata gate for release preparation and the protected catalog. */
export function validMidCatalogNotes(notes,version){
 return notes?.schema===1&&notes.version===version&&
  typeof notes.title==='string'&&Boolean(notes.title.trim())&&notes.title.length<=160&&
  /^20\d\d-\d\d-\d\d$/.test(notes.date||'')&&
  Array.isArray(notes.external)&&notes.external.length>=1&&notes.external.length<=30&&
  notes.external.every(item=>typeof item==='string'&&Boolean(item.trim())&&item.length<=1000);
}
