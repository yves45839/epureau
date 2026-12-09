"use client";
import {useEffect,useId,useRef,useState} from "react";
import Link from "next/link";
import type {NavItem} from "@/content/site";
import {useUi,useLanguage} from "./UiText";
import Icon from "./Icon";
export default function DropdownNavigation({items,mobile=false,className="",onNavigate}:{items:NavItem[];mobile?:boolean;className?:string;onNavigate?:()=>void}){
 const [open,setOpen]=useState<number|null>(null),root=useRef<HTMLElement>(null),id=useId(),ui=useUi(),language=useLanguage();
 const href=(path:string)=>path.startsWith("#")?path:(language==="en"?"/en":"/fr")+(path==="/"?"":path);
 useEffect(()=>{const close=(event:PointerEvent)=>{if(event.target instanceof Node&&!root.current?.contains(event.target))setOpen(null);};document.addEventListener("pointerdown",close);return()=>document.removeEventListener("pointerdown",close);},[]);
 return <nav ref={root} className={"dropdown-navigation "+(mobile?"is-mobile ":"is-desktop ")+className} aria-label={ui(mobile?"Navigation mobile":"Navigation principale")} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(null);}}>
  <ul>{items.map((item,index)=><li key={item.href} className={open===index?"expanded":""} onPointerEnter={event=>{if(!mobile&&event.pointerType==="mouse")setOpen(index);}} onPointerLeave={event=>{if(!mobile&&event.pointerType==="mouse"&&!event.currentTarget.contains(document.activeElement))setOpen(null);}} onKeyDown={event=>{if(event.key==="Escape"&&open===index){event.preventDefault();event.stopPropagation();setOpen(null);event.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();}}}>
   <div className="dropdown-heading"><Link href={href(item.href)} onClick={()=>{setOpen(null);onNavigate?.();}}>{ui(item.label)}</Link>{item.sous&&<button type="button" aria-label={(language==="en"?"Show submenu: ":"Afficher le sous-menu : ")+ui(item.label)} aria-expanded={open===index} aria-controls={id+"-"+index} onClick={()=>setOpen(open===index?null:index)} onKeyDown={event=>{if(event.key==="ArrowDown"){event.preventDefault();setOpen(index);requestAnimationFrame(()=>document.getElementById(id+"-"+index)?.querySelector<HTMLAnchorElement>("a")?.focus());}}}><Icon name="chev"/></button>}</div>
   {item.sous&&<ul id={id+"-"+index} className="dropdown-panel" hidden={open!==index}>{item.sous.map(sub=><li key={sub.href}><Link href={href(sub.href)} onClick={()=>{setOpen(null);onNavigate?.();}}><strong>{ui(sub.label)}</strong>{sub.desc&&<small>{ui(sub.desc)}</small>}</Link></li>)}</ul>}
  </li>)}</ul>
 </nav>;
}
