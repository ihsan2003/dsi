import type { Ecart } from "@/lib/reconciliation-core";

const TYPE_LABEL: Record<string, string> = {
  PRIVILEGE_NON_DECLARE: "Privilège non déclaré",
  DROIT_NON_DECLARE: "Droit non déclaré",
  DROIT_FANTOME: "Droit fantôme",
  ECART_PRIVILEGE: "Écart de privilège",
  TITULAIRE_INVALIDE: "Titulaire invalide",
  ACTIVITE_SANS_HABILITATION: "Activité sans habilitation",
  HABILITATION_DORMANTE: "Habilitation dormante",
  COMPTE_SANS_HABILITATION: "Compte sans habilitation",
  COMPTE_NON_UTILISE: "Compte non utilisé",
  HABILITATION_SANS_COMPTE: "Habilitation sans compte",
};

const CRIT_COLOR: Record<string, string> = {
  CRITIQUE: "#b91c1c",
  ELEVE: "#c2410c",
  MOYEN: "#a16207",
  FAIBLE: "#15803d",
};
const CRIT_LABEL: Record<string, string> = {
  CRITIQUE: "Critique",
  ELEVE: "Élevé",
  MOYEN: "Moyen",
  FAIBLE: "Faible",
};

const esc = (s: any) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export type StatsReconciliation = Record<string, number | boolean>;

/** Construit le corps HTML du rapport de réconciliation (PDF + e-mail). */
export function construireRapportHtml(
  ecarts: Ecart[],
  stats: StatsReconciliation,
  options?: { limite?: number; titreApp?: string }
): string {
  const limite = options?.limite ?? 50;
  const titreApp = options?.titreApp ?? "Gestion des Habilitations";
  const date = new Date().toLocaleString("fr-FR", { timeZone: "Africa/Casablanca" });
  const n = (k: string) => Number(stats[k] ?? 0);

  const carte = (label: string, val: number, color: string) => `
    <td style="padding:10px 14px;border-radius:8px;background:${color}1a;border:1px solid ${color}55;text-align:center;">
      <div style="font-size:22px;font-weight:700;color:${color};">${val}</div>
      <div style="font-size:11px;color:#334155;">${label}</div>
    </td>`;

  const top = ecarts.slice(0, limite);
  const lignes = top
    .map((e) => {
      const crit = e.criticite ?? "FAIBLE";
      const cible = esc(e.utilisateurNom || e.utilisateur || e.compteIdentifiant || "—");
      return `<tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;"><span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:11px;color:#fff;background:${CRIT_COLOR[crit]};">${CRIT_LABEL[crit]}</span></td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:600;">${e.scoreRisque ?? 0}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${esc(TYPE_LABEL[e.type] ?? e.type)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${cible}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${esc(e.application || "—")}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${esc(e.role || "—")}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:12px;">${esc(e.detail)}</td>
      </tr>`;
    })
    .join("");

  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"/></head>
  <body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;margin:0;padding:24px;">
    <div style="border-bottom:3px solid #1F3864;padding-bottom:12px;margin-bottom:18px;">
      <div style="font-size:20px;font-weight:700;color:#1F3864;">${esc(titreApp)}</div>
      <div style="font-size:15px;color:#334155;">Rapport de réconciliation des accès — déclaré vs réel</div>
      <div style="font-size:12px;color:#64748b;margin-top:4px;">Édité le ${esc(date)} — seuil de dormance : ${n("seuilJours")} j</div>
    </div>

    <table style="border-collapse:separate;border-spacing:8px;margin-bottom:8px;"><tr>
      ${carte("Écarts au total", n("totalEcarts"), "#1F3864")}
      ${carte("Critiques", n("critiques"), CRIT_COLOR.CRITIQUE)}
      ${carte("Élevés", n("eleves"), CRIT_COLOR.ELEVE)}
      ${carte("Moyens", n("moyens"), CRIT_COLOR.MOYEN)}
      ${carte("Faibles", n("faibles"), CRIT_COLOR.FAIBLE)}
    </tr></table>
    <table style="border-collapse:separate;border-spacing:8px;margin-bottom:20px;"><tr>
      ${carte("Privilège non déclaré", n("privilegeNonDeclare"), "#7c3aed")}
      ${carte("Droit non déclaré", n("droitNonDeclare"), "#0369a1")}
      ${carte("Droit fantôme", n("droitFantome"), "#be185d")}
      ${carte("Hab. dormantes", n("habilitationDormante"), "#0f766e")}
      ${carte("Comptes non utilisés", n("compteNonUtilise"), "#57534e")}
    </tr></table>

    <div style="font-size:14px;font-weight:700;color:#1F3864;margin-bottom:6px;">Écarts prioritaires (${top.length} sur ${ecarts.length})</div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead><tr style="background:#1F3864;color:#fff;text-align:left;">
        <th style="padding:8px;">Criticité</th><th style="padding:8px;text-align:center;">Score</th><th style="padding:8px;">Type</th>
        <th style="padding:8px;">Bénéficiaire / compte</th><th style="padding:8px;">Application</th><th style="padding:8px;">Rôle</th><th style="padding:8px;">Détail</th>
      </tr></thead>
      <tbody>${lignes || '<tr><td colspan="7" style="padding:12px;text-align:center;color:#64748b;">Aucun écart détecté.</td></tr>'}</tbody>
    </table>

    <div style="margin-top:24px;font-size:11px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:8px;">
      Document généré automatiquement par ${esc(titreApp)}. Rapprochement fondé sur les habilitations déclarées, les journaux d'activité et les attributions réelles importés.
    </div>
  </body></html>`;
}

/** Résumé texte court (pour l'objet ou le corps simple d'un e-mail). */
export function resumeTexte(stats: StatsReconciliation): string {
  const n = (k: string) => Number(stats[k] ?? 0);
  return `${n("totalEcarts")} écarts — ${n("critiques")} critiques, ${n("eleves")} élevés, ${n("moyens")} moyens, ${n("faibles")} faibles. Privilèges non déclarés : ${n("privilegeNonDeclare")}.`;
}
