"use client";
import {useEffect,useRef,useState} from "react";
import AdminImageField from "./AdminImageField";
import {useAdminUploads} from "./AdminUploads";
import {prepareImage,uploadAdminFile} from "./admin-image-upload";
import {marquesProduits} from "@/content/products";
import {announcementTypes} from "@/content/home-highlights";
type Field={key:string;label:string;type?:string};
export default function ContentField({field,value,onChange}:{field:Field;value:string;onChange:(value:string)=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 const {begin}=useAdminUploads(),operation=useRef<{controller:AbortController;finish:()=>void}|null>(null);
 useEffect(()=>()=>{operation.current?.controller.abort();operation.current?.finish();},[]);
 async function upload(file?:File){
  if(!file||operation.current)return;setBusy(true);setError("");
  const controller=new AbortController(),finish=begin();operation.current={controller,finish};
  try{const prepared=file.type.startsWith("image/")?(await prepareImage(file,controller.signal)).file:file;const data=await uploadAdminFile(prepared,controller.signal);controller.signal.throwIfAborted();onChange(data.url);}catch(e){if(!controller.signal.aborted)setError((e as Error).message);}finally{finish();operation.current=null;setBusy(false);}
 }
 if(field.type==="image")return <AdminImageField label={field.label} value={value} onChange={onChange}/>;
 return <div className="admin-field"><label>{field.label}{field.type==="boolean"?<input type="checkbox" checked={value==="oui"} onChange={e=>onChange(e.target.checked?"oui":"non")} />:field.type==="announcementType"?<select value={value||announcementTypes[0]} onChange={e=>onChange(e.target.value)}>{announcementTypes.map(type=><option key={type}>{type}</option>)}</select>:field.type==="long"?<textarea rows={4} value={value} onChange={e=>onChange(e.target.value)} maxLength={24000} />:field.type==="mediaType"?<select value={value} onChange={e=>onChange(e.target.value)}><option value="photo">Photo</option><option value="video">Vidéo</option></select>:field.type==="documentType"?<select value={value||"Fiche technique"} onChange={e=>onChange(e.target.value)}><option>Fiche technique</option><option>Brochure fabricant</option></select>:field.type==="brand"?<select value={value||marquesProduits[0]} onChange={e=>onChange(e.target.value)}>{marquesProduits.map(m=><option key={m} value={m}>{m}</option>)}</select>:field.key==="blogEnabled"?<select value={value} onChange={e=>onChange(e.target.value)}><option value="non">Non</option><option value="oui">Oui</option></select>:<input type={field.type==="date"?"date":"text"} value={value} onChange={e=>onChange(e.target.value)} maxLength={24000} />}</label>{field.type==="url"&&<><label className="admin-upload">{busy?"Téléversement…":"Choisir un fichier · 4 Mo max"}<input type="file" accept={field.key==="fiche"?"application/pdf":"image/jpeg,image/png,image/webp,application/pdf"} disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";void upload(file);}} /></label></>}{error&&<p role="alert" className="admin-error">{error}</p>}</div>;
}
