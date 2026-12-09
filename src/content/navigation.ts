import type {NavItem} from "./site";
export function siteNavigation(projects:{slug:string;nom:string}[],labels?:string[]):NavItem[]{
 const names=labels||["Nos métiers","Produits","Réalisations","À propos","Carrière"];
 return [
  {label:names[0],href:"/ingenierie/notre-expertise",sous:[
   {label:"Ingénierie de l'eau",href:"/ingenierie/notre-expertise",desc:"Conception, réalisation, exploitation"},
   {label:"Industries et travaux publics",href:"/service-aux-industries",desc:""},
   {label:"Hygiène institutionnelle",href:"/hygiene-institutionnelle",desc:""},
   {label:"Produits chimiques",href:"/negoce",desc:"NALCO · ECOLAB"},
  ]},
  {label:names[1],href:"/negoce",sous:[
   {label:"Catalogue produits",href:"/negoce#catalogue",desc:""},
   {label:"Produits NALCO",href:"/negoce?marque=NALCO#catalogue",desc:"Traitement des eaux industrielles"},
   {label:"Produits ECOLAB",href:"/negoce?marque=ECOLAB#catalogue",desc:"Hygiène & sécurité alimentaire"},
   {label:"Commodités & réactifs",href:"/negoce#commodites",desc:""},
  ]},
  {label:names[2],href:"/ingenierie/nos-realisations",sous:[{label:"Nos réalisations",href:"/ingenierie/nos-realisations",desc:""},...projects.map(project=>({label:project.nom,href:"/ingenierie/nos-realisations/"+encodeURIComponent(project.slug),desc:""}))]},
  {label:names[3],href:"/a-propos",sous:[{label:"Notre société",href:"/a-propos",desc:"Notre histoire et notre équipe"},{label:"Galerie photos",href:"/mediatheque#photos",desc:""},{label:"Galerie vidéos",href:"/mediatheque#videos",desc:""},{label:"Brochures",href:"/mediatheque#brochures",desc:""},{label:"Nous contacter",href:"/contact",desc:""},{label:"Réclamation client",href:"/reclamation-client",desc:""}]},
  {label:names[4],href:"/carriere",sous:[{label:"Rejoindre notre équipe",href:"/carriere",desc:""},{label:"Candidature spontanée",href:"/carriere#candidature",desc:""}]},
 ];
}
