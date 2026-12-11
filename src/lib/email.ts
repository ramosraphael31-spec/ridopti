import { getConfig } from "./config";

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Lien de désinscription (en-têtes List-Unsubscribe, désinscription en un clic). */
  unsubscribeUrl?: string;
}

/**
 * Envoi via l'API Resend. Sans RESEND_API_KEY, l'email est écrit dans les logs (mock) :
 * l'adresse est masquée, le contenu reste lisible pour le développement.
 */
export async function sendEmail(mail: Email): Promise<{ ok: boolean; mocked?: boolean; error?: string }> {
  const cfg = getConfig();
  if (!cfg.RESEND_API_KEY) {
    console.info(`[email mock] à ${maskEmail(mail.to)} : ${mail.subject}\n${mail.text}`);
    return { ok: true, mocked: true };
  }
  const headers: Record<string, string> = {};
  if (mail.unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${mail.unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: cfg.EMAIL_FROM, to: [mail.to], reply_to: cfg.EMAIL_REPLY_TO, subject: mail.subject, text: mail.text, html: mail.html, headers }),
  });
  if (!res.ok) return { ok: false, error: `Resend ${res.status}` };
  return { ok: true };
}

export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  return `${user.slice(0, 2)}***@${domain ?? ""}`;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Mise en page commune, sobre (beaucoup de messageries bloquent CSS et images). */
export function layout(title: string, bodyHtml: string, footerHtml: string) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f6f5f2;font-family:Arial,Helvetica,sans-serif;color:#16181b">
<div style="max-width:560px;margin:0 auto;padding:24px">
<p style="font-weight:800;font-size:20px;letter-spacing:.5px;margin:0 0 16px">RID<span style="color:#e8590c">OPTI</span></p>
<div style="background:#fff;border-radius:16px;padding:24px">
<h1 style="font-size:20px;margin:0 0 12px">${escapeHtml(title)}</h1>
${bodyHtml}
</div>
<p style="font-size:12px;color:#6b6f76;margin:16px 4px 0">${footerHtml}</p>
</div></body></html>`;
}

export function button(href: string, label: string) {
  return `<p style="margin:20px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#e8590c;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px">${escapeHtml(label)}</a></p>`;
}
