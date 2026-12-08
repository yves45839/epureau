import {siteText, siteLanguage, localizedMetadata} from "@/lib/site-language";
import PageSections from "@/components/PageSections";
import { pageValues } from "@/lib/cms";
import type { Metadata } from "next";
import Image from "@/components/SiteImage";
import ProjectAnchor from "@/components/ProjectAnchor";
import Link from "next/link";
import Icon from "@/components/Icon";
import { PageHeader, BandeAppel } from "@/components/ui";
import { projectList } from "@/lib/cms";
import { projectPath } from "@/content/projects";

const baseMetadata: Metadata = {
  title: "Nos réalisations",
  description:
    "Stations d'épuration conçues, installées et mises en service par EPUREAU Côte d’Ivoire : EUROLAIT, CHR D’ADZOPÉ, PISAM, MIPA et GARDEN CENTER.",
};

export default async function NosRealisations() {
  const language = await siteLanguage();
  const realisations = await projectList();
  const values = await pageValues("ingenierie-nos-realisations");
  const ui=await siteText();
  const t = (id: string, fallback: string) => ui(values[id] ?? fallback);



  return <PageSections page="ingenierie-nos-realisations" values={values}>
<PageHeader
        fil={["Ingénierie de l'eau", "Nos réalisations"]}
        titre={t("f001", "Nos réalisations")}
        lead={t("f002", "Stations conçues, installées et mises en service.")}
      />
<section className="sec"><ProjectAnchor />
        <div className="wrap">
          <div className="projects rvs">
            {realisations.map((r) => (
              <article className="proj" key={r.slug} id={r.slug}>
                <Link className="im" href={`/${language}${projectPath(r.slug)}`} aria-label={`${ui("Voir le projet")} ${r.nom}`}>
                  <Image src={r.image} alt={`${ui("Projet")} ${r.nom}`} width={640} height={245} sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />
                  </Link>
                  <div className="cap">
                    <span className="t">{r.type}</span>
                    <span className="c">
                      {r.debit}
                      <small>{r.unite}</small>
                    </span>
                  </div><div className="bd">
                  <h3><Link href={`/${language}${projectPath(r.slug)}`}>{r.nom}</Link></h3>
                  <span className="cl">{r.client}</span>
                  <p>{r.texte}</p>
                  <Link className="arrow-link more" data-project-href href={`/${language}${projectPath(r.slug)}`}>{t("f003", "Le projet en détail")}<Icon name="arrow" /></Link>
                  <Link className="arrow-link more" href={`${language === "en" ? "/en" : ""}/mediatheque?projet=${encodeURIComponent(r.slug)}#photos`}>{t("f004", "Photos du chantier ")}<Icon name="arrow" />
                  </Link>
                </div>
              </article>
            ))}

            <div className="proj-end">
              <span className="eyebrow">{t("f005", "Votre site")}</span>
              <h3>{t("f006", "La prochaine station est peut-être la vôtre")}</h3>
              <p>{t("f007", "Décrivez-nous l'effluent, le débit et les contraintes du site : nous établissons une note de dimensionnement et une proposition chiffrée.")}</p>
              <Link className="btn btn-light" href="/contact">{t("f008", "Demander une cotation ")}<Icon name="arrow" />
              </Link>
            </div>
          </div>
        </div>
      </section>
<BandeAppel titre={t("f009", "Une station à concevoir ou à réhabiliter ?")} texte={t("f010", "Transmettez-nous les caractéristiques de votre effluent, le débit à traiter et vos contraintes de site : nous vous proposerons une solution adaptée et chiffrée.")} />
</PageSections>;
}

export async function generateMetadata(){return localizedMetadata(baseMetadata);}
