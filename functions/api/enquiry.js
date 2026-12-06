/**
 * Cloudflare Pages Function: POST /api/enquiry
 *
 * Sends website enquiries by email through Resend (https://resend.com).
 * Required environment variables (Cloudflare Pages > Settings > Environment variables):
 *   RESEND_API_KEY  - API key from Resend
 *   ENQUIRY_TO      - inbox that receives enquiries, e.g. nandhucargos7@gmail.com
 *   ENQUIRY_FROM    - verified sender, e.g. "Nandhu Cargos Website <enquiries@yourdomain.in>"
 *
 * If these are not set, the function answers 503 and the website offers
 * email / phone alternatives instead. It never reports a false success.
 */
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, max) : '');
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function onRequestPost({ request, env }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: 'invalid_body' }, 400);
  }

  // honeypot: bots fill the hidden "website" field
  if (clean(data.website, 200)) return json({ ok: true });

  const f = {
    name: clean(data.name, 100),
    company: clean(data.company, 120),
    phone: clean(data.phone, 20),
    email: clean(data.email, 120),
    service: clean(data.service, 60),
    direction: clean(data.direction, 20),
    mode: clean(data.mode, 20),
    message: clean(data.message, 2000),
  };
  const digits = f.phone.replace(/\D/g, '');
  if (f.name.length < 2 || digits.length < 8 || digits.length > 15) {
    return json({ ok: false, error: 'validation' }, 422);
  }
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) {
    return json({ ok: false, error: 'validation' }, 422);
  }

  if (!env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  const rows = [
    ['Name', f.name], ['Company', f.company], ['Phone', f.phone], ['Email', f.email],
    ['Service', f.service], ['Direction', f.direction], ['Mode', f.mode], ['Cargo details', f.message],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n');
  const html = `<h2>New website enquiry</h2><table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v || '-').replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.ENQUIRY_FROM,
      to: [env.ENQUIRY_TO],
      reply_to: f.email || undefined,
      subject: `Website enquiry: ${f.name}${f.company ? ' (' + f.company + ')' : ''}`,
      text,
      html,
    }),
  });

  if (!res.ok) return json({ ok: false, error: 'send_failed' }, 502);
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: 'method_not_allowed' }, 405);
