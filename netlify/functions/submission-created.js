// Déclenchée automatiquement par Netlify à chaque envoi d'un formulaire (Netlify Forms).
// Envoie via Brevo : 1) la demande à l'agence, 2) une confirmation au client s'il a laissé un email.
//
// Variables d'environnement (Netlify › Project configuration › Environment variables) :
//   BREVO_API_KEY   clé API Brevo (SMTP & API › API Keys)
//   MAIL_FROM       expéditeur validé dans Brevo (ex. contact@agence-flex.fr)
//   MAIL_TO         boîte qui reçoit les demandes
//   MAIL_FROM_NAME  (optionnel) nom affiché, « Agence Flex » par défaut

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const PHONE = "07 82 04 85 52";

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const LABELS = {
  nom: "Nom",
  email: "Email",
  telephone: "Téléphone",
  offre: "Offre",
  projet: "Projet",
  jour: "Jour",
  heure: "Heure",
};

function layout(title, body) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#F6F5F1;font-family:Arial,Helvetica,sans-serif;color:#121513">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0F7B52;height:6px;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:28px 28px 8px"><p style="margin:0;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#0F7B52;font-weight:bold">Agence Flex</p>
<h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:normal">${title}</h1></td></tr>
<tr><td style="padding:12px 28px 28px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #ECEAE4;font-size:13px;color:#6B716D">Agence Flex · Agence web à Nice · ${PHONE}</td></tr>
</table></td></tr></table></body></html>`;
}

function fieldsTable(data) {
  const rows = Object.keys(LABELS)
    .filter((k) => data[k])
    .map(
      (k) =>
        `<tr><td style="padding:8px 12px 8px 0;color:#6B716D;vertical-align:top;white-space:nowrap">${LABELS[k]}</td><td style="padding:8px 0;white-space:pre-line">${esc(data[k])}</td></tr>`
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${rows}</table>`;
}

function fieldsText(data) {
  return Object.keys(LABELS)
    .filter((k) => data[k])
    .map((k) => `${LABELS[k]} : ${data[k]}`)
    .join("\n");
}

async function sendMail({ to, replyTo, subject, html, text }) {
  const res = await fetch(BREVO_URL, {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.MAIL_FROM, name: process.env.MAIL_FROM_NAME || "Agence Flex" },
      to,
      ...(replyTo ? { replyTo } : {}),
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

exports.handler = async (event) => {
  const missing = ["BREVO_API_KEY", "MAIL_FROM", "MAIL_TO"].filter((k) => !process.env[k]);
  if (missing.length) {
    console.error("Variables manquantes :", missing.join(", "));
    return { statusCode: 500, body: "Configuration email incomplète" };
  }

  let payload;
  try {
    ({ payload } = JSON.parse(event.body || "{}"));
  } catch {
    return { statusCode: 400, body: "Corps invalide" };
  }
  if (!payload || !payload.data) return { statusCode: 400, body: "Aucune donnée" };

  const form = payload.form_name;
  const data = payload.data;
  if (data["bot-field"]) return { statusCode: 200, body: "ignoré" };

  const isCall = form === "rappel";
  const clientEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "") ? data.email.trim() : null;
  const who = data.nom || data.telephone || clientEmail || "un visiteur";

  // 1) Notification à l'agence
  const subject = isCall
    ? `Appel à rappeler : ${data.jour || "?"} à ${data.heure || "?"} (${data.telephone || "sans numéro"})`
    : `Nouvelle demande ${data.offre ? "« " + data.offre + " » " : ""}de ${who}`;
  const intro = isCall
    ? `<p style="margin:0 0 12px">Un visiteur a réservé un appel depuis le site.</p>`
    : `<p style="margin:0 0 12px">Nouvelle demande reçue depuis le formulaire de contact.</p>`;
  const tel = data.telephone
    ? `<p style="margin:20px 0 0"><a href="tel:${esc(String(data.telephone).replace(/[^\d+]/g, ""))}" style="background:#0F7B52;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;display:inline-block;font-weight:bold">Appeler ${esc(data.telephone)}</a></p>`
    : "";

  await sendMail({
    to: [{ email: process.env.MAIL_TO }],
    replyTo: clientEmail ? { email: clientEmail, name: data.nom || clientEmail } : undefined,
    subject,
    html: layout(isCall ? "Appel réservé" : "Nouvelle demande", intro + fieldsTable(data) + tel),
    text: `${isCall ? "Appel réservé" : "Nouvelle demande"}\n\n${fieldsText(data)}`,
  });

  // 2) Confirmation au client
  if (clientEmail) {
    const body = isCall
      ? `<p style="margin:0 0 12px">Bonjour${data.nom ? " " + esc(data.nom) : ""},</p>
<p style="margin:0 0 12px">C’est noté : je vous appelle <strong>${esc(data.jour)} à ${esc(data.heure)}</strong> au ${esc(data.telephone)}.</p>
<p style="margin:0">Un empêchement ? Répondez simplement à cet email ou appelez le ${PHONE}.</p>`
      : `<p style="margin:0 0 12px">Bonjour${data.nom ? " " + esc(data.nom) : ""},</p>
<p style="margin:0 0 12px">Merci pour votre message, je l’ai bien reçu et je reviens vers vous rapidement.</p>
<p style="margin:0 0 16px">Pour rappel, voici votre demande :</p>${fieldsTable(data)}
<p style="margin:16px 0 0">Besoin d’en parler tout de suite ? Appelez le ${PHONE}.</p>`;
    try {
      await sendMail({
        to: [{ email: clientEmail, name: data.nom || clientEmail }],
        replyTo: { email: process.env.MAIL_TO },
        subject: isCall ? `Votre appel avec Agence Flex : ${data.jour} à ${data.heure}` : "Agence Flex a bien reçu votre demande",
        html: layout(isCall ? "Votre appel est réservé" : "Demande bien reçue", body),
        text: isCall
          ? `C’est noté : je vous appelle ${data.jour} à ${data.heure} au ${data.telephone}. Un empêchement ? Répondez à cet email ou appelez le ${PHONE}.`
          : `Merci pour votre message, je reviens vers vous rapidement.\n\n${fieldsText(data)}\n\nBesoin d’en parler tout de suite ? ${PHONE}`,
      });
    } catch (err) {
      console.error("Confirmation client non envoyée :", err.message);
    }
  }

  return { statusCode: 200, body: "ok" };
};
