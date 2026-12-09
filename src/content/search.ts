export const normalizeSearch=(text:string)=>text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’']/g," ").replace(/\s+/g," ").trim();
export const matchesSearch=(text:string,query:string)=>normalizeSearch(query).split(" ").filter(Boolean).every(term=>normalizeSearch(text).includes(term));
export type SearchOption={key:string;label:string;detail?:string;href?:string};
export type SearchEntry=SearchOption&{text:string};
export function searchEntries(entries:SearchEntry[],query:string,limit=8):SearchOption[]{
 const term=normalizeSearch(query);if(!term)return [];
 return entries.filter(entry=>matchesSearch(entry.label+" "+(entry.detail||"")+" "+entry.text,query))
  .map((entry,index)=>({entry,index,rank:normalizeSearch(entry.label)===term?0:normalizeSearch(entry.label).startsWith(term)?1:normalizeSearch(entry.label).includes(term)?2:3}))
  .sort((a,b)=>a.rank-b.rank||a.index-b.index).slice(0,limit).map(({entry:{key,label,detail,href}})=>({key,label,detail,href}));
}
export function adminSearchText(key:string,value:Record<string,unknown>){
 const data=(value.draft??value) as Record<string,unknown>;
 return [key,value.title,value.name,...["nom","title","name","email","reference","marque","categorie","gamme","album","client","description"].map(field=>data[field])].filter(v=>typeof v==="string").join(" ");
}
