import { siteConfig } from "@/config/site";
import type { ContactRequest } from "@/features/contact/contact.types";

export const confirmationCopy = {
  en: { subject: `We received your message | ${siteConfig.name}`, greeting: (name: string) => `Hello ${name},`, received: "Thank you for getting in touch. We have received your message and appreciate you sharing your project with us.", next: "Our team will review your request and get back to you by email to discuss the next steps.", reference: "Reference", signoff: "Best regards," },
  fr: { subject: `Nous avons reçu votre message | ${siteConfig.name}`, greeting: (name: string) => `Bonjour ${name},`, received: "Merci de nous avoir contactés et de nous avoir présenté votre projet. Nous avons bien reçu votre message.", next: "Notre équipe va étudier votre demande et vous répondra par e-mail pour discuter de la suite.", reference: "Référence", signoff: "Bien cordialement," },
  ar: { subject: `وصلتنا رسالتك | ${siteConfig.name}`, greeting: (name: string) => `مرحبًا ${name}،`, received: "شكرًا لتواصلك معنا ومشاركتنا مشروعك. لقد تلقينا رسالتك.", next: "سيراجع فريقنا طلبك ويتواصل معك عبر البريد الإلكتروني لمناقشة الخطوات التالية.", reference: "الرقم المرجعي", signoff: "مع أطيب التحيات،" },
} as const;

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export function renderContactConfirmationEmail(request: ContactRequest & { id: string; createdAt: Date }) {
  const copy = confirmationCopy[request.locale];
  const direction = request.locale === "ar" ? "rtl" : "ltr";
  return `<!doctype html><html lang="${request.locale}" dir="${direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f5f5f7;color:#1d1d1f;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f5f7"><tr><td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #e5e5ea;border-radius:16px"><tr><td dir="${direction}" style="padding:32px">
        <img src="cid:site-logo" width="48" height="48" alt="${escapeHtml(siteConfig.name)} logo" style="display:block;border:0">
        <p style="margin:12px 0 24px;font-size:20px;font-weight:bold">${escapeHtml(siteConfig.name)}</p>
        <div style="height:4px;background:#0071e3"></div>
        <h1 style="margin:28px 0 16px;font-size:24px;line-height:32px">${escapeHtml(copy.greeting(request.name))}</h1>
        <p style="font-size:16px;line-height:26px">${copy.received}</p><p style="font-size:16px;line-height:26px">${copy.next}</p>
        <p style="margin:24px 0;color:#48484a;font-size:13px">${copy.reference}: <span dir="ltr">${escapeHtml(request.id)}</span></p>
        <p style="margin:24px 0 0;font-size:15px;line-height:24px">${copy.signoff}<br>${escapeHtml(siteConfig.name)}</p>
      </td></tr><tr><td dir="${direction}" style="padding:20px 32px;border-top:1px solid #e5e5ea;font-size:12px"><a href="${siteConfig.url}" style="color:#0066cc">${escapeHtml(new URL(siteConfig.url).hostname)}</a> · <a href="mailto:${siteConfig.contact.email}" style="color:#0066cc">${siteConfig.contact.email}</a></td></tr></table>
    </td></tr></table>
  </body></html>`;
}
