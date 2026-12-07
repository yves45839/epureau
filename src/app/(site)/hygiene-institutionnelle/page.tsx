import {siteText, localizedMetadata, siteLanguage} from "@/lib/site-language";
import UiText from "@/components/UiText";
import PageSections from "@/components/PageSections";
import {pageValues} from "@/lib/cms";
import {hygieneTopics} from "@/content/hygiene-topics";
import type {Metadata} from "next";
import Image from "next/image";
import Icon from "@/components/Icon";
import {PageHeader, BandeAppel} from "@/components/ui";
import styles from "./hygiene.module.css";

const baseMetadata: Metadata = {
  title: "Hygiène institutionnelle",
  description: "Hygiène du linge, des locaux et des cuisines professionnelles.",
};

const etablissements = ["PISAM", "CHR D’ADZOPÉ", "Hôpitaux & cliniques", "Hôtels & résidences", "Cuisines centrales", "Buanderies & pressings"];

export default async function Hygiene() {
  const values = await pageValues("hygiene-institutionnelle");
  const ui = await siteText();
  const language = await siteLanguage();
  const t = (id: string) => ui(values[id] ?? "");

  return <PageSections page="hygiene-institutionnelle" values={values}>
    <PageHeader fil={["Hygiène institutionnelle"]} titre={t("f001")} lead={t("f002")} />
    <section className="sec">
      <div className="wrap">
        <div className={`split ${styles.intro}`}>
          <div className="sec-head rv" style={{margin: 0}}>
            <h2 className="title">{t("f003")}</h2>
            <div className={styles.copy}><p>{t("f004")}</p><p>{t("f016")}</p></div>
          </div>
          <figure className="photo illustrated-photo rv">
            <Image unoptimized src={t("f005")} alt={t("f006")} width={640} height={480} style={{objectPosition: "70% 50%"}} />
            <figcaption>{t("f007")}</figcaption>
          </figure>
        </div>

        <nav className={`hyg ${styles.topics}`} aria-label={ui("Choisir une solution d’hygiène")}>
          {hygieneTopics.map(topic => <a className={styles.topic} key={topic.id} href={`#${topic.id}`}>
            <span className={styles.icon}><Icon name={topic.icon} /></span>
            <span className={styles.topicTitle}>{t(topic.title)}</span>
            <span className={styles.topicSummary}>{t(topic.summary)}</span>
            <Icon name="arrow" />
          </a>)}
        </nav>

        <div className={styles.details}>
          {hygieneTopics.map((topic, index) => <section className={styles.detail} id={topic.id} key={topic.id} aria-labelledby={`${topic.id}-title`}>
            <div className={styles.detailHeading}>
              <span className={styles.number} aria-hidden="true">0{index + 1}</span>
              <h2 id={`${topic.id}-title`}>{t(topic.heading)}</h2>
            </div>
            <div className={styles.copy}>{t(topic.intro).split(/\n\s*\n/).filter(Boolean).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>
            <h3 className={styles.listTitle}>{ui("Nos solutions comprennent :")}</h3>
            <ul className={styles.services}>{t(topic.points).split("\n").filter(line => line.trim()).map((point, i) => {
              const separator = point.indexOf(":");
              return <li key={i}>{separator > 0 ? <><strong>{point.slice(0, separator).trim()}</strong><span>{point.slice(separator + 1).trim()}</span></> : <span>{point}</span>}</li>;
            })}</ul>
            <a className={styles.contact} href={`/${language}/contact`}>{ui("Contacter notre équipe")} <Icon name="arrow" /></a>
          </section>)}
        </div>

        <div className="clients rv">{etablissements.map(e => <span key={e}><UiText text={e} /></span>)}</div>
      </div>
    </section>
    <BandeAppel titre={t("f008")} texte={t("f009")} />
  </PageSections>;
}

export async function generateMetadata() {return localizedMetadata(baseMetadata);}
