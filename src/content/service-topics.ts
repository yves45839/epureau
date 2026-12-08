import {hygieneTopics} from "./hygiene-topics";

export const serviceTopics: Record<string,{label:string;href:string}[]> = {
  ingenierie: [
    {label:"Conception",href:"/ingenierie/notre-expertise#conception"},
    {label:"Réalisation",href:"/ingenierie/notre-expertise#realisation"},
    {label:"Mise en service",href:"/ingenierie/notre-expertise#mise-en-service"},
  ],
  industries: [
    {label:"Produits formulés",href:"/service-aux-industries#produits-formules"},
    {label:"Utilités industrielles",href:"/service-aux-industries#utilites-industrielles"},
    {label:"Nettoyage industriel",href:"/service-aux-industries#nettoyage-industriel"},
  ],
  hygiene: hygieneTopics.map(topic=>({label:topic.label,href:`/hygiene-institutionnelle#${topic.id}`})),
  produits: [
    {label:"NALCO",href:"/negoce?marque=NALCO#catalogue"},
    {label:"ECOLAB",href:"/negoce?marque=ECOLAB#catalogue"},
    {label:"Commodités & réactifs",href:"/negoce#commodites"},
  ],
};
