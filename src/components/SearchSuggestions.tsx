"use client";
import {useId,useState,type KeyboardEvent} from "react";
import type {SearchOption} from "@/content/search";

export default function SearchSuggestions({label,value,onChange,options,onSelect,placeholder="",empty="Aucun résultat.",loading=false,error="",autoFocus=false,minimum=1,loadingText="Recherche…",countLabel="suggestion(s)"}:{label:string;value:string;onChange:(value:string)=>void;options:SearchOption[];onSelect:(option:SearchOption)=>void;placeholder?:string;empty?:string;loading?:boolean;error?:string;autoFocus?:boolean;minimum?:number;loadingText?:string;countLabel?:string}){
 const id=useId(),[open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const shown=open&&value.trim().length>=minimum;
 const current=active>=0&&active<options.length?active:-1;
 function select(option:SearchOption){setOpen(false);setActive(-1);onSelect(option);}
 function keydown(event:KeyboardEvent<HTMLInputElement>){
  if(event.key==="Escape"&&shown){event.preventDefault();event.stopPropagation();setOpen(false);setActive(-1);return;}
  if(["ArrowDown","ArrowUp"].includes(event.key)){event.preventDefault();setOpen(true);const next=options.length?(event.key==="ArrowDown"?(current+1)%options.length:(current<=0?options.length:current)-1):-1;setActive(next);if(next>=0)requestAnimationFrame(()=>document.getElementById(id+"-"+next)?.scrollIntoView({block:"nearest"}));}
  if(event.key==="Enter"){event.preventDefault();if(shown&&!loading&&!error&&options.length)select(options[current>=0?current:0]);}
 }
 return <div className="suggest-search" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget)){setOpen(false);setActive(-1);}}}>
  <label htmlFor={id}>{label}</label>
  <input id={id} type="search" role="combobox" aria-autocomplete="list" aria-expanded={shown} aria-controls={shown?id+"-results":undefined} aria-activedescendant={shown&&current>=0?id+"-"+current:undefined} autoComplete="off" autoFocus={autoFocus} value={value} placeholder={placeholder} onFocus={()=>setOpen(true)} onChange={event=>{setActive(-1);setOpen(true);onChange(event.target.value);}} onKeyDown={keydown}/>
  {shown&&<div className="suggest-panel">
   <p className="suggest-status" role="status">{loading?loadingText:error||(!options.length?empty:options.length+" "+countLabel)}</p>
   <ul id={id+"-results"} role="listbox" aria-label={label} aria-busy={loading}>{!loading&&!error&&options.map((option,index)=><li key={option.key} role="presentation"><button type="button" role="option" id={id+"-"+index} aria-selected={current===index} tabIndex={-1} onPointerDown={event=>event.preventDefault()} onClick={()=>select(option)}><strong>{option.label}</strong>{option.detail&&<small>{option.detail}</small>}</button></li>)}</ul>
  </div>}
 </div>;
}
