import {siteText, localizedMetadata} from "@/lib/site-language";
import UiText from "@/components/UiText";
import PageSections from "@/components/PageSections";
import { pageValues } from "@/lib/cms";
import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import Schema from "@/components/Schema";
import { PageHeader, BandeAppel } from "@/components/ui";
import { etapes } from "@/content/site";

const baseMetadata: Metadata = {
  title: "Notre expertise — Ingénierie du traitement de l'eau",
  description:
    "Bureau d'études, réalisation et mise en service : EPUREAU Côte d’Ivoire conçoit et livre des unités de traitement des eaux clés en main en Côte d'Ivoire.",
};



export default async function NotreExpertise() {
  const values = await pageValues("ingenierie-notre-expertise");
  const ui=await siteText();
  const t = (id: string, fallback: string) => ui(values[id] ?? fallback);
  const stageIds=["conception","realisation","mise-en-service"];
  const stages=etapes.map((stage,index)=>{
    const field=(offset:number)=>"f"+String(20+index*4+offset).padStart(3,"0");
    return {id:stageIds[index],cle:t(field(0),stage.cle),titre:t(field(1),stage.titre),texte:t(field(2),stage.texte),points:t(field(3),stage.points.join("\n")).split("\n").filter(Boolean)};
  });

const services = [
  { icone: "search", titre: t("f008", "Audit et diagnostic"), texte: t("f009", "Analyse de l'effluent, mesures sur site et diagnostic des ouvrages existants.") },
  { icone: "chart", titre: t("f010", "Études et dimensionnement"), texte: t("f011", "Notes de calculs, choix du procédé et dimensionnement des ouvrages.") },
  { icone: "wrench", titre: t("f012", "Travaux et installation"), texte: t("f013", "Génie civil, montage des équipements et raccordements hydrauliques et électriques.") },
  { icone: "droplet", titre: t("f014", "Mise en service"), texte: t("f015", "Nous réalisons les essais, les réglages et l’optimisation des procédés afin d’assurer le bon fonctionnement des installations et de garantir les performances attendues.") },
  { icone: "boxes", titre: t("f016", "Exploitation et réactifs"), texte: t("f017", "Selon les besoins, des produits NALCO peuvent être utilisés lors de la mise en service. Pour la suite de l’exploitation, une proposition est soumise au client ; après son accord, une cotation lui est transmise.") },
  { icone: "users", titre: t("f018", "Formation des équipes"), texte: t("f019", "Transfert de compétences aux exploitants et assistance à la prise en main des équipements.") },
];

  return <PageSections page="ingenierie-notre-expertise" values={values}>
<PageHeader
        image="/images/illustrations/ingenierie.webp"
        fil={["Ingénierie de l'eau", "Notre expertise"]}
        titre={t("f001", "De la conception à l'exploitation, EPUREAU Côte d’Ivoire assure toute la chaîne")}
        lead={t("f002", "Nous nous engageons sur les performances, les coûts et le respect des délais grâce à des méthodes d'installation adaptées, jusqu'à la livraison clés en main des unités de traitement.")}
      />
<section className="sec">
        <div className="wrap">
          <div className="process">
            <div className="steps">
              <span className="line" />
              {stages.map((e, i) => (
                <article className={`step${i === 0 ? " on" : ""} service-topic`} id={e.id} key={e.id} data-stage={i + 1}>
                  <span className="k"><UiText text={e.cle} /></span>
                  <h3><UiText text={e.titre} /></h3>
                  <p><UiText text={e.texte} /></p>
                  <ul>
                    {e.points.map((p) => (
                      <li key={p}><UiText text={p} /></li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <Schema />
          </div>
        </div>
      </section>
<section className="sec alt">
        <div className="wrap">
          <div className="sec-head rv">
            <span className="eyebrow">{t("f003", "Services complémentaires")}</span>
            <h2 className="title">{t("f004", "Ce que nous prenons en charge")}</h2>
          </div>
          <div className="services rvs">
            {services.map((s) => (
              <div className="svc" key={s.titre}>
                <span className="ic">
                  <Icon name={s.icone} />
                </span>
                <div>
                  <b>{s.titre}</b>
                  <p>{s.texte}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 34 }}>
            <Link className="btn btn-ghost" href="/ingenierie/nos-realisations">{t("f005", "Voir nos réalisations ")}<Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
<BandeAppel
        titre={t("f006", "Une station à concevoir ou à réhabiliter ?")}
        texte={t("f007", "Transmettez-nous les caractéristiques de votre effluent, le débit à traiter et vos contraintes de site : nous vous proposerons une solution adaptée et chiffrée.")}
      />
</PageSections>;
}

export async function generateMetadata(){return localizedMetadata(baseMetadata);}
