"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {useLanguage} from "./UiText";
import Icon from "./Icon";
import SearchSuggestions from "./SearchSuggestions";
import type {SearchOption} from "@/content/search";

export default function SiteSearch(){
 const [open,setOpen]=useState(false),language=useLanguage(),trigger=useRef<HTMLButtonElement>(null);
 return <><button ref={trigger} type="button" className="site-search-toggle" aria-label={language==="en"?"Search the site":"Rechercher sur le site"} onClick={()=>setOpen(true)}><Icon name="search"/></button>{open&&<SearchDialog language={language} returnFocus={trigger} onClose={()=>setOpen(false)}/>}</>;
}
function SearchDialog({language,onClose,returnFocus}:{language:"fr"|"en";onClose:()=>void;returnFocus:React.RefObject<HTMLButtonElement|null>}){
 const dialog=useRef<HTMLDialogElement>(null),router=useRouter(),en=language==="en";
 const [query,setQuery]=useState(""),[state,setState]=useState<{query:string;items:SearchOption[];error:string}>({query:"",items:[],error:""});
 const eligible=query.trim().length>=2,loading=eligible&&state.query!==query;
 useEffect(()=>{const overflow=document.body.style.overflow;dialog.current?.showModal();document.body.style.overflow="hidden";return()=>{document.body.style.overflow=overflow;requestAnimationFrame(()=>returnFocus.current?.focus());};},[returnFocus]);
 useEffect(()=>{
  if(query.trim().length<2)return;
  const controller=new AbortController(),timer=setTimeout(async()=>{
   try{const response=await fetch("/api/search?lang="+language+"&q="+encodeURIComponent(query),{signal:controller.signal,cache:"no-store"});const data=await response.json();if(!response.ok)throw Error(data.message);if(!controller.signal.aborted)setState({query,items:data.results,error:""});}
   catch(error){if(!controller.signal.aborted)setState({query,items:[],error:error instanceof Error?error.message:(en?"Search unavailable.":"Recherche indisponible.")});}
  },220);return()=>{clearTimeout(timer);controller.abort();};
 },[query,language,en]);
 return <dialog ref={dialog} className="site-search-dialog" aria-labelledby="site-search-title" onCancel={event=>{event.preventDefault();onClose();}} onClose={onClose} onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();onClose();}}} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
  <header><div><h2 id="site-search-title">{en?"What are you looking for?":"Que recherchez-vous ?"}</h2><p>{en?"Find a service, product or project.":"Retrouvez un métier, un produit ou une réalisation."}</p></div><button type="button" aria-label={en?"Close search":"Fermer la recherche"} onClick={onClose}><Icon name="x"/></button></header>
  <SearchSuggestions label={en?"Search the site":"Rechercher sur le site"} value={query} onChange={setQuery} options={state.query===query?state.items:[]} loading={loading} error={state.query===query?state.error:""} onSelect={option=>{if(option.href){router.push(option.href);onClose();}}} autoFocus minimum={2} placeholder={en?"E.g. NALCO, PISAM, hygiene…":"Ex. NALCO, PISAM, hygiène…"} empty={en?"No results. Try another word.":"Aucun résultat. Essayez un autre mot."} loadingText={en?"Searching…":"Recherche…"} countLabel={en?"suggestion(s)":"suggestion(s)"}/>
  {!eligible&&<p className="search-help">{en?"Type at least 2 characters. Use the arrow keys to select a suggestion, then Enter.":"Saisissez au moins 2 caractères. Utilisez les flèches pour choisir une suggestion, puis Entrée."}</p>}
 </dialog>;
}
