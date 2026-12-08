export type AdminImage={url:string;title:string;source:string};
export type UploadedImage={url:string;name:string;type:string};
type ImageDocument={key:string;value:{title:string;deleted?:boolean;draft:Record<string,string>;published?:Record<string,string>|null}};

export function collectAdminImages(groups:{source:string;documents:ImageDocument[]}[],uploads:UploadedImage[]){
 const images=new Map<string,AdminImage>();
 function add(url:string,title:string,source:string){
  if(typeof url!=="string"||!url||images.has(url)||images.size>=2000)return;
  if(!/\.(?:jpe?g|png|webp|avif|svg)(?:[?#]|$)/i.test(url))return;
  if(!/^\/(?!\/)/.test(url)){try{const parsed=new URL(url);if(parsed.protocol!=="https:"||parsed.username||parsed.password)return;}catch{return;}}
  if(/[\s\\\u0000-\u001f]/.test(url))return;
  images.set(url,{url,title,source});
 }
 uploads.filter(file=>file.type.startsWith("image/")).forEach(file=>add(file.url,file.name,"Images importées"));
 for(const group of groups)for(const doc of group.documents){
  if(doc.value.deleted)continue;
  for(const data of [doc.value.draft,doc.value.published]){
   if(!data)continue;
   for(const [key,value] of Object.entries(data)){
    if(key.startsWith("__"))continue;
    add(value,data.title||data.nom||doc.value.title,group.source);
   }
   try{
    const layout=JSON.parse(data.__layout||"{}");
    for(const block of layout.sections||[]){add(block.image,block.title||doc.value.title,group.source);for(const item of block.items||[])add(item.image,item.title||block.title||doc.value.title,group.source);}
   }catch{/* An unfinished layout must not prevent access to the library. */}
  }
 }
 return [...images.values()];
}
