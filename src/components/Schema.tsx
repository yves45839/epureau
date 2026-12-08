"use client";

import {useUi} from "./UiText";
import styles from "./Schema.module.css";

/** An indicative process overview, not a prescription for one reactor technology. */
export default function Schema() {
  const ui=useUi();
  return <figure className={styles.diagram}>
    <figcaption><span>{ui("Schéma de principe · filières de traitement")}</span><h3>{ui("Une filière adaptée à chaque projet")}</h3></figcaption>
    <ol className={styles.flow}>
      <li><span className={styles.number}>01</span><div><h4>{ui("Eaux à traiter")}</h4><p>{ui("Caractérisation de l’effluent")}</p></div></li>
      <li><span className={styles.number}>02</span><div><h4>{ui("Prétraitements adaptés")}</h4></div></li>
      <li className={styles.options}><span className={styles.number}>03</span><div><h4>{ui("Procédés selon les besoins")}</h4>
        <div className={styles.paths}>
          <div><b>{ui("Traitement biologique")}</b><p>{ui("Boues activées · SBR · MBBR")}</p></div>
          <div><b>{ui("Traitement physico-chimique")}</b><p>{ui("Coagulation, floculation, décantation ou flottation (DAF)")}</p></div>
        </div>
      </div></li>
      <li><span className={styles.number}>04</span><div><h4>{ui("Finition et contrôles adaptés")}</h4></div></li>
      <li className={styles.result}><span className={styles.number}>05</span><div><h4>{ui("Eau traitée")}</h4><p>{ui("Rejet ou réutilisation selon le projet")}</p></div></li>
    </ol>
    <p className={styles.note}>{ui("Filières indicatives, à choisir ou à combiner selon l’effluent, les objectifs de traitement et les contraintes du site. Gestion des boues selon le procédé retenu.")}</p>
  </figure>;
}
