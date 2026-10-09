export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculerReconciliation } from "@/lib/reconciliation-core";
import { construireRapportHtml, resumeTexte } from "@/lib/rapport-reconciliation";

/**
 * Rapport de réconciliation (Point 5).
 *  POST { action: "PDF" }   -> crée une demande de génération PDF, renvoie request_id (le client interroge /status).
 *  POST { action: "EMAIL" } -> envoie la synthèse des écarts par e-mail au(x) RSSI.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const role = (session.user as any).role;
  if (role !== "ADMIN_SI" && role !== "RSSI")
    return NextResponse.json({ error: "Accès réservé RSSI / Administrateur SI" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const action = (body?.action || "PDF").toUpperCase();
  const seuilJours = Math.max(1, Number(body?.seuil) || 90);

  const { ecarts, stats } = await calculerReconciliation(seuilJours);
  const html = construireRapportHtml(ecarts, stats as any, { titreApp: "Gestion des Habilitations" });

  if (action === "PDF") {
    try {
      const createResponse = await fetch("https://apps.abacus.ai/api/createConvertHtmlToPdfRequest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
        },
        body: JSON.stringify({
          html_content: html,
          pdf_options: { format: "A4", landscape: true, print_background: true, margin: { top: "12mm", bottom: "14mm", left: "10mm", right: "10mm" } },
        }),
      });
      if (!createResponse.ok) {
        const e = await createResponse.json().catch(() => ({}));
        return NextResponse.json({ error: e.error || "Échec de création du PDF" }, { status: 500 });
      }
      const { request_id } = await createResponse.json();
      if (!request_id) return NextResponse.json({ error: "Aucun identifiant de demande PDF" }, { status: 500 });
      return NextResponse.json({ ok: true, request_id });
    } catch (e) {
      console.error("Erreur création PDF réconciliation:", e);
      return NextResponse.json({ error: "Échec de création du PDF" }, { status: 500 });
    }
  }

  if (action === "EMAIL") {
    // Destinataires : RSSI actifs ; à défaut, le demandeur ; possibilité de forcer via body.recipient.
    let destinataires: string[] = [];
    const forced = (body?.recipient || "").toString().trim();
    if (forced) destinataires = [forced];
    else {
      const rssi = await prisma.user.findMany({ where: { role: "RSSI", actif: true }, select: { email: true } });
      destinataires = rssi.map((u) => u.email).filter(Boolean) as string[];
      if (destinataires.length === 0) {
        const me = (session.user as any).email;
        if (me) destinataires = [me];
      }
    }
    if (destinataires.length === 0)
      return NextResponse.json({ error: "Aucun destinataire RSSI disponible" }, { status: 400 });

    const appUrl = process.env.NEXTAUTH_URL || "";
    const hostname = appUrl ? new URL(appUrl).hostname : "mail.abacusai.app";
    const subject = `Rapport de réconciliation des accès — ${resumeTexte(stats as any)}`;

    let envoyes = 0;
    for (const email of destinataires) {
      try {
        const resp = await fetch("https://apps.abacus.ai/api/sendNotificationEmail", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
          },
          body: JSON.stringify({
            app_id: process.env.WEB_APP_ID,
            notification_id: process.env.NOTIF_ID_RAPPORT_DE_RCONCILIATION_DES_ACCS,
            subject: subject.slice(0, 480),
            body: html,
            is_html: true,
            recipient_email: email,
            sender_email: `noreply@${hostname}`,
            sender_alias: "Gestion des Habilitations",
          }),
        });
        const r = await resp.json().catch(() => ({}));
        if (r?.success || r?.notification_disabled) envoyes++;
      } catch (e) {
        console.error("Erreur envoi e-mail rapport:", e);
      }
    }
    return NextResponse.json({ ok: true, envoyes, destinataires: destinataires.length });
  }

  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
}
