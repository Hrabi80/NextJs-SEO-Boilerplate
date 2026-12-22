import type { ContactRequest } from "@/features/contact/contact.types";
import { siteConfig } from "@/config/site";

type ContactNotification = ContactRequest & { id: string; createdAt: Date };

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return character;
    }
  });

const row = (label: string, value: string) => `
  <tr>
    <td style="padding:8px 20px;color:#48484a;font-size:13px;line-height:20px;vertical-align:top;width:128px">${label}</td>
    <td dir="auto" style="padding:8px 20px;color:#1d1d1f;font-size:14px;line-height:22px;vertical-align:top;word-break:break-word">${escapeHtml(value)}</td>
  </tr>`;

export function renderContactNotificationEmail(request: ContactNotification) {
  const details = [
    row("Name", request.name),
    row("Email", request.email),
    ...(request.company ? [row("Company", request.company)] : []),
    row("Language", request.locale.toUpperCase()),
    row("Received (UTC)", request.createdAt.toISOString()),
    row("Reference", request.id),
  ].join("");
  const logoUrl = "cid:site-logo";
  const safeEmail = escapeHtml(request.email);

  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background-color:#f5f5f7;color:#1d1d1f;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f5f5f7">
      <tr><td align="center" style="padding:32px 16px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;background-color:#ffffff;border:1px solid #e5e5ea;border-radius:16px;overflow:hidden">
          <tr><td style="padding:28px 32px 24px">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
              <td><img src="${escapeHtml(logoUrl)}" width="48" height="48" alt="${escapeHtml(siteConfig.name)} logo" style="display:block;border:0"></td>
              <td style="padding-left:12px;color:#1d1d1f;font-size:20px;font-weight:700;letter-spacing:-0.3px">${escapeHtml(siteConfig.name)}</td>
            </tr></table>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px"><tr>
              <td height="4" style="height:4px;background-color:#0071e3;border-radius:4px"><span style="display:block;width:28px;height:4px;background-color:#c25100;border-radius:4px"></span></td>
            </tr></table>
            <p style="margin:24px 0 8px;color:#0071e3;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">Contact request</p>
            <h1 style="margin:0;color:#1d1d1f;font-size:26px;line-height:34px;font-weight:700">New message from ${escapeHtml(request.name)}</h1>
            <p style="margin:12px 0 0;color:#48484a;font-size:15px;line-height:24px">A new message has arrived through the website. Reply directly to continue the conversation.</p>
          </td></tr>
          <tr><td style="padding:0 32px 24px">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eaf3ff;border-radius:12px">
              ${details}
            </table>
          </td></tr>
          <tr><td style="padding:0 32px 28px">
            <p style="margin:0 0 10px;color:#48484a;font-size:13px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase">Message</p>
            <div dir="auto" style="padding:18px 20px;border:1px solid #e5e5ea;border-radius:12px;background-color:#ffffff;color:#1d1d1f;font-size:15px;line-height:25px;white-space:pre-wrap;word-break:break-word">${escapeHtml(request.message)}</div>
          </td></tr>
          <tr><td style="padding:0 32px 32px">
            <a href="mailto:${safeEmail}" style="display:inline-block;padding:12px 20px;border-radius:8px;background-color:#0071e3;color:#ffffff;font-size:14px;line-height:20px;font-weight:700;text-decoration:none">Reply to ${escapeHtml(request.name)}</a>
          </td></tr>
          <tr><td style="padding:20px 32px;border-top:1px solid #e5e5ea;color:#6e6e73;font-size:12px;line-height:20px">
            Sent from <a href="${escapeHtml(siteConfig.url)}" style="color:#0066cc;text-decoration:underline">${escapeHtml(new URL(siteConfig.url).hostname)}</a> · Reference ${escapeHtml(request.id)}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
