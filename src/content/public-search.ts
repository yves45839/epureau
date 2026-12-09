import type {ContentData,PageDefinition} from "./admin-types";
import {customPagePath,pageLayout,sectionCatalog} from "./page-builder";
import {publicEnglish} from "./public-english";
import {uiText} from "./ui-english";
import type {SearchEntry} from "./search";
type Published={key:string;data:ContentData};
export function publicSearchEntries(groups:Record<string,Published[]>,definitions:PageDefinition[],language:"fr"|"en"):SearchEntry[]{
 const ui=(text:string)=>uiText(text,language),prefix=language==="en"?"/en":"/fr",result:SearchEntry[]=[];
 const dataOf=(data:ContentData)=>language==="en"?publicEnglish(data):data;
 const add=(key:string,label:string,detail:string,path:string,text:string)=>result.push({key,label:label||key.split(":").at(-1)||key,detail,href:prefix+(path==="/"?"":path),text});
 for(const record of groups.pages||[]){
  const definition=definitions.find(page=>page.key===record.key),path=definition?.path||customPagePath(record.key);if(!path)continue;
  const data=dataOf(record.data),layout=pageLayout(record.key,data),active=new Set(layout.sections.filter(block=>block.type==="builtin").flatMap(block=>sectionCatalog[record.key]?.find(section=>section.id===block.source)?.fields||[]));
  const words=(definition?.fields||[]).filter(field=>active.has(field.key)&&(!field.type||["text","long"].includes(field.type))).map(field=>data[field.key]||"");
  for(const block of layout.sections)if(block.type!=="builtin")words.push(block.title,block.text,...block.items.flatMap(item=>[item.title,item.text]));
  add("pages:"+record.key,data.title||ui(definition?.title||record.key),ui("Page"),path,[data.description,...words].join(" "));
 }
 for(const {key,data:raw} of groups.products||[]){const data=dataOf(raw);add("products:"+key,data.nom,ui("Produit")+" · "+data.marque,"/negoce/"+encodeURIComponent(key),[data.reference,data.marque,data.categorie,data.gamme,data.usage,data.secteurs,data.texte].join(" "));}
 for(const {key,data:raw} of groups.projects||[]){const data=dataOf(raw);add("projects:"+key,data.nom,ui("Réalisation")+" · "+data.client,"/ingenierie/nos-realisations/"+encodeURIComponent(key),[data.client,data.type,data.texte].join(" "));}
 if(groups.settings?.[0]?.data.blogEnabled==="oui")for(const {key,data:raw} of groups.blog||[]){const data=dataOf(raw);add("blog:"+key,data.title,ui("Article"),"/blog/"+encodeURIComponent(key),[data.description,data.text].join(" "));}
 return result;
}
