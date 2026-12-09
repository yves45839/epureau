"use client";

import SearchSuggestions from "./SearchSuggestions";
import {searchEntries} from "@/content/search";
import {useRouter} from "next/navigation";
import {useState} from "react";
import type {Product} from "@/content/admin-types";
import {filterProducts, productCategory} from "@/content/product-catalog";
import {marquesProduits} from "@/content/products";
import {useUi} from "./UiText";
import ProductCards from "./ProductCards";

export default function ProductCatalog({products, prefix = "", initialBrand = ""}:{products:Product[];prefix?:string;initialBrand?:string}) {
  const ui=useUi(),router=useRouter();
  const [search,setSearch]=useState("");
  const [brand,setBrand]=useState(initialBrand);
  const [category,setCategory]=useState("");
  const [limit,setLimit]=useState(36);
  const categories=[...new Set(products.filter(p=>!brand||p.marque===brand).map(productCategory))];
  const visible=filterProducts(products,search,brand,category);
  const suggestions=searchEntries(visible.map(product=>({key:product.slug,label:product.nom,detail:product.marque+" · "+ui(productCategory(product)),href:prefix+"/negoce/"+encodeURIComponent(product.slug),text:[product.reference,product.usage,product.texte,product.secteurs].join(" ")})),search);
  const displayed=visible.slice(0,limit);
  const groups=[...new Set(displayed.map(productCategory))];
  return <div className="product-catalog" id="catalogue">
    <span className="eyebrow">{ui("Catalogue produits")}</span>
    <h2 className="title">{ui("La solution adaptée à votre activité")}</h2>
    <p className="lead">{ui("Explorez nos produits par marque et par catégorie. Consultez une fiche produit ou demandez un devis personnalisé.")}</p>
    <div className="catalog-filters" role="search" aria-label={ui("Filtrer les produits")}>
      <SearchSuggestions label={ui("Rechercher un produit")} value={search} onChange={value=>{setSearch(value);setLimit(36);}} options={suggestions} onSelect={option=>{if(option.href)router.push(option.href);}} placeholder={ui("Nom, référence, application…")} empty={ui("Aucun résultat.")}/>
      <label>{ui("Marque")}<select value={brand} onChange={e=>{setBrand(e.target.value);setCategory("");setLimit(36);}}><option value="">{ui("Toutes les marques")}</option>{marquesProduits.filter(m=>m===brand||products.some(p=>p.marque===m)).map(m=><option key={m} value={m}>{ui(m)}</option>)}</select></label>
      <label>{ui("Catégorie")}<select value={category} onChange={e=>{setCategory(e.target.value);setLimit(36);}}><option value="">{ui("Toutes les catégories")}</option>{categories.map(c=><option key={c} value={c}>{ui(c)}</option>)}</select></label>
    </div>
    <div className="catalog-results"><p role="status">{visible.length} {ui(visible.length === 1 ? "produit" : "produits")}</p>{(search||brand||category)&&<button type="button" onClick={()=>{setSearch("");setBrand("");setCategory("");}}>{ui("Réinitialiser les filtres")}</button>}</div>
    {groups.map(group=><section className="catalog-group" key={group} aria-label={ui(group)}><h3>{ui(group)}</h3><ProductCards produits={displayed.filter(p=>productCategory(p)===group)} prefix={prefix} /></section>)}
    {displayed.length<visible.length&&<button className="btn btn-ghost" type="button" onClick={()=>setLimit(limit+36)}>{ui("Afficher plus de produits")} ({displayed.length}/{visible.length})</button>}
    {!visible.length&&<div className="catalog-empty"><h3>{ui("Aucun produit ne correspond à votre recherche.")}</h3><p>{ui("Modifiez vos filtres ou contactez notre équipe pour une référence précise.")}</p></div>}
    <p className="catalog-note">{ui("Disponibilité, conditionnement et adéquation à votre installation à confirmer avec notre équipe. Prix sur devis.")}</p>
  </div>;
}
