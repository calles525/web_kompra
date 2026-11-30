import nodemailer from "nodemailer";

const BRAND = {
  cobalto: "#1F4BFF",
  coral: "#FF6A3D",
  marino: "#0E1A3D",
  celeste: "#7FA2FF",
  niebla: "#EDF2FF",
};

function esc(s: unknown) {
  return String(s ?? "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c] || c));
}

export function getMailer() {
  const user = import.meta.env.GMAIL_USER;
  const pass = import.meta.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

export function buildContactConfirmationHtml(name: string) {
  const safeName = esc(name);
  const logoUrl = "https://kompra.plus/images/logo%20kompra.svg";
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#EDF2FF;font-family:'Segoe UI',Arial,sans-serif;color:#0E1A3D;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EDF2FF;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(14,26,61,0.08);">
        <tr>
          <td style="background:linear-gradient(135deg,#0E1A3D 0%,#15244D 100%);padding:32px 32px 28px;text-align:center;">
            <div style="display:inline-block;">
              <span style="font-size:32px;font-weight:700;color:#FFFFFF;letter-spacing:-0.5px;vertical-align:middle;">Kompra</span>
              <img src="${logoUrl}" alt="+" width="32" height="32" style="vertical-align:middle;margin-left:4px;display:inline-block;">
            </div>
            <p style="margin:12px 0 0;font-size:14px;color:#7FA2FF;letter-spacing:0.3px;">Compra hoy, paga en cuotas</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 32px 16px;">
            <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#1F4BFF;text-transform:uppercase;letter-spacing:1px;">Mensaje recibido</p>
            <h1 style="margin:0 0 20px;font-size:26px;line-height:1.3;color:#0E1A3D;font-weight:700;">¡Hola${safeName ? ", " + safeName : ""}!</h1>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#334155;">Hemos recibido tu mensaje correctamente. Gracias por comunicarte con <strong style="color:#1F4BFF;">Kompra+</strong>.</p>
            <p style="margin:0 0 24px;font-size:16px;line-height:1.7;color:#334155;">Nuestro equipo lo revisará y te responderá <strong>a la brevedad posible</strong>.</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EDF2FF;border-radius:14px;border-left:4px solid #1F4BFF;">
              <tr><td style="padding:18px 20px;">
                <p style="margin:0;font-size:14px;line-height:1.6;color:#0E1A3D;"><strong style="color:#1F4BFF;">¿Qué sigue?</strong><br>Un asesor de Kompra+ se pondrá en contacto contigo por este medio o por teléfono si lo indicaste.</p>
              </td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 32px 32px;">
            <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#64748B;">Mientras tanto, puedes conocer más sobre cómo comprar en cuotas con tiendas aliadas.</p>
            <a href="https://kompra.plus" style="display:inline-block;background:#1F4BFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:14px 28px;border-radius:12px;">Visitar Kompra+</a>
          </td>
        </tr>
        <tr>
          <td style="background:#F8FAFF;padding:24px 32px;border-top:1px solid rgba(127,162,255,0.2);">
            <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#64748B;text-align:center;"><strong style="color:#0E1A3D;">Kompra+</strong> · Compra hoy, paga en cuotas</p>
            <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#64748B;text-align:center;">Kompra+ te conecta con tiendas aliadas. El crédito lo otorga la tienda.</p>
            <p style="margin:0;font-size:12px;line-height:1.6;color:#94A3B8;text-align:center;">
              <a href="mailto:kompra.mas.ve@gmail.com" style="color:#1F4BFF;text-decoration:none;">kompra.mas.ve@gmail.com</a> · <a href="tel:+584245283266" style="color:#1F4BFF;text-decoration:none;">+58 424 528 3266</a>
            </p>
          </td>
        </tr>
      </table>
      <p style="margin:20px 0 0;font-size:11px;color:#94A3B8;text-align:center;max-width:600px;">Este es un correo automático de confirmación. Por favor no respondas directamente a este mensaje.</p>
    </td></tr>
  </table>
</body>
</html>`;
}

export interface ContactNotificationData {
  name: string;
  email: string;
  phone?: string;
  interest?: string;
  message?: string;
  source?: string;
}

export function buildContactNotificationHtml(data: ContactNotificationData) {
  const logoUrl = "https://kompra.plus/images/logo%20kompra.svg";
  const rows = [
    ["Nombre", data.name],
    ["Correo", data.email],
    ["Teléfono", data.phone || "No indicado"],
    ["Interés", data.interest || "No indicado"],
    ["Origen", data.source || "Web"],
  ].map(([k, v]) => `
    <tr>
      <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748B;border-bottom:1px solid rgba(127,162,255,.15);width:140px;">${esc(k)}</td>
      <td style="padding:12px 16px;font-size:14px;color:#0E1A3D;border-bottom:1px solid rgba(127,162,255,.15);">${esc(v)}</td>
    </tr>`).join("");
  const msgBlock = data.message?.trim() ? `
    <tr><td style="padding:24px 32px 0;">
      <p style="margin:0 0 10px;font-size:13px;font-weight:600;color:#1F4BFF;text-transform:uppercase;letter-spacing:1px;">Mensaje</p>
      <div style="background:#EDF2FF;border-radius:14px;padding:18px 20px;font-size:14px;line-height:1.7;color:#334155;">${esc(data.message).replace(/\n/g, "<br>")}</div>
    </td></tr>` : "";
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#EDF2FF;font-family:'Segoe UI',Arial,sans-serif;color:#0E1A3D;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EDF2FF;padding:32px 16px;"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 8px 30px rgba(14,26,61,0.08);">
      <tr><td style="background:linear-gradient(135deg,#0E1A3D 0%,#15244D 100%);padding:28px 32px;text-align:center;">
        <span style="font-size:30px;font-weight:700;color:#FFFFFF;vertical-align:middle;">Kompra</span>
        <img src="${logoUrl}" alt="+" width="30" height="30" style="vertical-align:middle;margin-left:4px;display:inline-block;">
        <p style="margin:10px 0 0;font-size:13px;color:#7FA2FF;">Notificación interna</p>
      </td></tr>
      <tr><td style="padding:32px 32px 8px;">
        <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#FF6A3D;text-transform:uppercase;letter-spacing:1px;">Nuevo contacto web</p>
        <h1 style="margin:0 0 20px;font-size:24px;line-height:1.3;color:#0E1A3D;font-weight:700;">Solicitud recibida</h1>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(127,162,255,.2);border-radius:14px;overflow:hidden;">${rows}</table>
      </td></tr>
      ${msgBlock}
      <tr><td style="padding:24px 32px 32px;">
        <a href="mailto:${esc(data.email)}" style="display:inline-block;background:#1F4BFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:14px 28px;border-radius:12px;">Responder al contacto</a>
      </td></tr>
      <tr><td style="background:#F8FAFF;padding:20px 32px;border-top:1px solid rgba(127,162,255,0.2);">
        <p style="margin:0;font-size:12px;color:#64748B;text-align:center;">Correo generado automáticamente desde la web de Kompra+.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

export async function sendContactConfirmation(to: string, name: string) {
  const mailer = getMailer();
  const user = import.meta.env.GMAIL_USER;
  if (!mailer || !user) {
    console.warn("GMAIL_USER/GMAIL_APP_PASSWORD not configured; skipping confirmation email");
    return { sent: false, reason: "not-configured" };
  }
  await mailer.sendMail({
    from: `"Kompra+" <${user}>`,
    to,
    subject: "Hemos recibido tu mensaje | Kompra+",
    html: buildContactConfirmationHtml(name),
    text: `Hola${name ? ", " + name : ""}!\n\nHemos recibido tu mensaje correctamente. Gracias por comunicarte con Kompra+.\n\nNuestro equipo lo revisará y te responderá a la brevedad posible.\n\nKompra+ te conecta con tiendas aliadas. El crédito lo otorga la tienda.\nkompra.mas.ve@gmail.com | +58 424 528 3266`,
  });
  return { sent: true };
}

export async function sendContactNotification(data: ContactNotificationData) {
  const mailer = getMailer();
  const user = import.meta.env.GMAIL_USER;
  if (!mailer || !user) {
    console.warn("GMAIL_USER/GMAIL_APP_PASSWORD not configured; skipping notification email");
    return { sent: false, reason: "not-configured" };
  }
  const subjectName = data.name ? ` - ${data.name}` : "";
  await mailer.sendMail({
    from: `"Kompra+ Web" <${user}>`,
    to: user,
    replyTo: data.email,
    subject: `Nuevo contacto web${subjectName} | Kompra+`,
    html: buildContactNotificationHtml(data),
    text: `Nuevo contacto web\n\nNombre: ${data.name}\nCorreo: ${data.email}\nTeléfono: ${data.phone || "No indicado"}\nInterés: ${data.interest || "No indicado"}\nOrigen: ${data.source || "Web"}\n\nMensaje:\n${data.message || "(sin mensaje)"}`,
  });
  return { sent: true };
}
