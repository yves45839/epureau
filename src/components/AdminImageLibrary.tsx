"use client";
import {useEffect,useId,useRef,useState} from "react";
import SearchSuggestions from "./SearchSuggestions";
import {matchesSearch,searchEntries} from "@/content/search";
import type {AdminImage} from "@/content/admin-images";
export default function AdminImageLibrary({onChoose,onClose}:{onChoose:(url:string)=>void;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),id=useId();
 const [images,setImages]=useState<AdminImage[]>([]),[search,setSearch]=useState(""),[limit,setLimit]=useState(36),[error,setError]=useState(""),[loading,setLoading]=useState(true),[version,setVersion]=useState(0);
 useEffect(()=>{dialog.current?.showModal();const overflow=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=overflow;};},[]);
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/admin/images",{signal:controller.signal,cache:"no-store"}).then(async response=>{
   const result=await response.json();if(!response.ok)throw Error(result.message||"Bibliothèque indisponible.");setImages(result.images);
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
  return()=>controller.abort();
 },[version]);
 const filtered=images.filter(image=>matchesSearch(image.title+" "+image.source,search));
 return <dialog ref={dialog} className="admin-image-library" aria-labelledby={id} onClose={onClose} onCancel={e=>{e.preventDefault();onClose();}} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();onClose();}}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <header><div><h2 id={id}>Choisir une image existante</h2><p>Réutilisez une image du site sans l’importer à nouveau.</p></div><button type="button" className="admin-button secondary" onClick={onClose} aria-label="Fermer la bibliothèque">Fermer</button></header>
  <SearchSuggestions label="Rechercher une image" value={search} onChange={value=>{setSearch(value);setLimit(36);}} options={searchEntries(images.map(image=>({key:image.url,label:image.title,detail:image.source,text:""})),search)} onSelect={option=>onChoose(option.key)} placeholder="Nom de fichier, page, projet…" autoFocus/>
  {loading?<p role="status">Chargement des images…</p>:error?<div role="alert" className="admin-error">{error}<button type="button" className="admin-button secondary" onClick={()=>{setError("");setLoading(true);setVersion(v=>v+1);}}>Réessayer</button></div>:<>
   <p role="status">{filtered.length} image{filtered.length!==1?"s":""}</p>
   <div className="admin-image-grid">{filtered.slice(0,limit).map(image=><button key={image.url} type="button" onClick={()=>onChoose(image.url)} aria-label={"Utiliser l’image : "+image.title}><img src={image.url} alt="" loading="lazy" width={200} height={140}/><span>{image.title}</span><small>{image.source}</small></button>)}</div>
   {!filtered.length&&<p className="admin-empty">Aucune image trouvée. Essayez un autre mot ou importez une photo.</p>}
   {filtered.length>limit&&<button type="button" className="admin-button secondary" onClick={()=>setLimit(n=>n+36)}>Afficher plus d’images</button>}
  </>}
 </dialog>;
}
