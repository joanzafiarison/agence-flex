// Barre d'onglets numérotée des projets (01 Réservation, 02 E-commerce…).
// Retirée du site statique pour l'instant : à réutiliser quand plusieurs études de cas seront publiées.
//
// Usage :
//   import data from "../data/etudes-de-cas.json";
//   <OngletsProjets etudes={data.etudesDeCas} lienEtude="/etudes-de-cas" />
//   // ne montrer que les études publiées :
//   <OngletsProjets etudes={data.etudesDeCas.filter((e) => e.publie)} />

import { useId, useRef, useState } from "react";

const styles = {
  barre: { background: "#D8402B", borderRadius: 18, padding: 8, display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24 },
  onglet: (actif) => ({
    flex: "1 1 180px", minHeight: 46, border: 0, borderRadius: 12, cursor: "pointer",
    font: "600 15px Inter, sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    background: actif ? "#fff" : "transparent", color: actif ? "#121513" : "#fff",
    boxShadow: actif ? "0 6px 16px -8px rgba(0,0,0,.35)" : "none",
  }),
  carte: { background: "#fff", border: "1px solid #E7E4DC", borderRadius: 32, padding: "clamp(24px, 3.5vw, 48px)", display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center" },
  texte: { flex: "1 1 380px", display: "flex", flexDirection: "column", gap: 18 },
  pastille: (e) => ({ background: e.couleur, color: e.couleurTexte, width: 46, height: 46, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", font: "700 15px Outfit, sans-serif", boxShadow: "0 0 0 5px #F1EFE9" }),
  titre: { margin: 0, fontFamily: "Outfit, sans-serif", fontWeight: 400, fontSize: "clamp(28px, 2.8vw, 40px)", lineHeight: 1.1, letterSpacing: "-0.02em" },
  intro: { margin: 0, fontSize: 17, lineHeight: 1.6, color: "#4A504C" },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: 15, lineHeight: 1.5 },
  boutons: { display: "flex", flexWrap: "wrap", gap: 12, marginTop: 6 },
  btnPlein: { background: "#0F7B52", color: "#fff", textDecoration: "none", padding: "14px 22px", borderRadius: 999, fontWeight: 600, fontSize: 15 },
  btnContour: { border: "1.5px solid #121513", color: "#121513", textDecoration: "none", padding: "13px 20px", borderRadius: 999, fontWeight: 600, fontSize: 15 },
  visuel: (e) => ({ flex: "1.2 1 440px", borderRadius: 26, padding: "clamp(18px, 3vw, 40px)", background: `${e.couleur} url(${e.fond}) center/cover` }),
  image: { width: "100%", display: "block", borderRadius: 16, boxShadow: "0 24px 50px -24px rgba(0,0,0,.55)" },
  vide: { width: "100%", aspectRatio: "16 / 10", borderRadius: 16, background: "rgba(255,255,255,.88)", display: "flex", alignItems: "center", justifyContent: "center", color: "#4A504C", fontWeight: 600 },
};

export default function OngletsProjets({ etudes = [], lienEtude = "etudes-de-cas.html" }) {
  const [actif, setActif] = useState(0);
  const refs = useRef([]);
  const base = useId();
  if (!etudes.length) return null;
  const e = etudes[Math.min(actif, etudes.length - 1)];

  const clavier = (ev, i) => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    const n = (i + (ev.key === "ArrowRight" ? 1 : etudes.length - 1)) % etudes.length;
    setActif(n);
    refs.current[n]?.focus();
  };

  return (
    <div>
      {etudes.length > 1 && (
        <div role="tablist" aria-label="Projets" style={styles.barre}>
          {etudes.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="tab"
              id={`${base}-tab-${i}`}
              aria-selected={i === actif}
              aria-controls={`${base}-panel`}
              tabIndex={i === actif ? 0 : -1}
              onClick={() => setActif(i)}
              onKeyDown={(ev) => clavier(ev, i)}
              style={styles.onglet(i === actif)}
            >
              <span style={{ fontSize: 12 }}>{x.numero}</span>
              {x.onglet}
            </button>
          ))}
        </div>
      )}

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${actif}`} style={styles.carte}>
        <div style={styles.texte}>
          <span style={styles.pastille(e)}>{e.numero}</span>
          <h3 style={styles.titre}>{e.accueil.titre}</h3>
          <p style={styles.intro}>{e.accueil.intro}</p>
          <ul style={styles.liste}>
            {e.accueil.points.map((p) => (
              <li key={p.fonctionnalite}>
                <strong>{p.fonctionnalite}</strong> → {p.benefice}
              </li>
            ))}
          </ul>
          <div style={styles.boutons}>
            {e.lienDemo && <a href={e.lienDemo} style={styles.btnPlein}>Tester la démo en live</a>}
            <a href={`${lienEtude}#${e.id}`} style={styles.btnContour}>Voir l’étude de cas →</a>
          </div>
        </div>
        <div style={styles.visuel(e)}>
          {e.visuel ? <img src={e.visuel} alt={e.accueil.titre} style={styles.image} /> : <div style={styles.vide}>Capture ou GIF à venir</div>}
        </div>
      </div>
    </div>
  );
}
