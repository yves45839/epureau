"use client";
import UiText,{useUi} from "./UiText";
import Link from "next/link";
import Image from "next/image";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import Icon from "./Icon";
import DropdownNavigation from "./DropdownNavigation";
import SiteSearch from "./SiteSearch";
import {siteNavigation} from "@/content/navigation";
export default function Nav({projects}:{projects:{slug:string;nom:string}[]}){
 const pathname=usePathname();return <NavigationContent key={pathname} projects={projects}/>;
}
function NavigationContent({projects}:{projects:{slug:string;nom:string}[]}){
 const ui=useUi(),[scrolled,setScrolled]=useState(false),[progress,setProgress]=useState(0),[mobile,setMobile]=useState(false),items=siteNavigation(projects);
 useEffect(()=>{const scroll=()=>{const y=window.scrollY,h=document.documentElement.scrollHeight-window.innerHeight;setScrolled(y>60);setProgress(h>0?y/h:0);};scroll();window.addEventListener("scroll",scroll,{passive:true});return()=>window.removeEventListener("scroll",scroll);},[]);
 useEffect(()=>{if(!mobile)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previous;};},[mobile]);
 useEffect(()=>{const media=window.matchMedia("(min-width:1101px)"),close=()=>setMobile(false);media.addEventListener("change",close);return()=>media.removeEventListener("change",close);},[]);
 return <><header className={"nav"+(scrolled?" scrolled":"")} id="nav"><div className="wrap"><div className="nav-bar">
  <Link className="logo" href="/" aria-label={ui("EPUREAU Côte d’Ivoire — accueil")}><Image src="/images/logo.png" alt="EPUREAU Côte d’Ivoire" width={560} height={162} priority/></Link>
  <DropdownNavigation items={items} className="internal-desktop"/><SiteSearch/>
  <Link className="btn btn-primary btn-sm" href="/contact"><UiText text="Demander une cotation"/><Icon name="arrow"/></Link>
  <button type="button" className="burger" aria-label={ui(mobile?"Fermer le menu":"Ouvrir le menu")} aria-expanded={mobile} aria-controls="internal-mobile-menu" onClick={()=>setMobile(value=>!value)}><Icon name={mobile?"x":"menu"}/></button>
 </div></div><div className="progress" aria-hidden="true"><i style={{transform:`scaleX(${progress})`}}/></div></header>
 <div id="internal-mobile-menu" className={"mnav"+(mobile?" open":"")} hidden={!mobile} onKeyDown={event=>{if(event.key==="Escape"){setMobile(false);document.querySelector<HTMLButtonElement>(".nav .burger")?.focus();}}}><DropdownNavigation items={items} mobile onNavigate={()=>setMobile(false)}/><Link className="mobile-contact" href="/contact" onClick={()=>setMobile(false)}>{ui("Demander une cotation")}</Link></div></>;
}
