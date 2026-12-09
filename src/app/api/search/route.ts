import {publishedDocuments,pageDefinitions} from "@/lib/cms";
import {publicSearchEntries} from "@/content/public-search";
import {searchEntries} from "@/content/search";
export const runtime="nodejs";
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function GET(request:Request){
 const params=new URL(request.url).searchParams,query=(params.get("q")||"").trim().slice(0,120),language=params.get("lang")==="en"?"en":"fr";
 if(query.length<2)return json({results:[]});
 try{
  const sections=["pages","products","projects","settings","blog"];
  // Always use published French source data, even with an administrator's preview cookie.
  const rows=await Promise.all(sections.map(section=>publishedDocuments(section,false,"fr")));
  return json({results:searchEntries(publicSearchEntries(Object.fromEntries(sections.map((section,index)=>[section,rows[index]])),pageDefinitions,language),query,12)});
 }catch{return json({message:language==="en"?"Search is temporarily unavailable. Please try again.":"La recherche est momentanément indisponible. Réessayez."},503);}
}
