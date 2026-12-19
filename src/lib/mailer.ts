/**
 * Sends email through Resend (https://resend.com) with a plain HTTPS call.
 * RESEND_API_KEY   your key
 * MAIL_FROM        e.g. "Scar <login@yourdomain.com>"  (for first tests: "Scar <onboarding@resend.dev>",
 *                  which Resend only delivers to your own account email until you verify a domain)
 */
export const mailOn = () => !!process.env.RESEND_API_KEY;

/** In development (or AUTH_DEV_OTP=true) without a mail key, the code is shown on screen and in the server log. */
export const devOtpMode = () => !mailOn() && (process.env.NODE_ENV !== "production" || process.env.AUTH_DEV_OTP === "true");

export async function sendMail(to: string, subject: string, html: string, text: string): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM || "Scar <onboarding@resend.dev>", to: [to], subject, html, text }),
  });
  if (!res.ok) throw new Error(`Mail provider error ${res.status}`);
}

export function otpEmail(code: string, minutes: number) {
  const text = `Your Scar login code is ${code}. It expires in ${minutes} minutes. If you did not ask for it, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:#0c0b0a;padding:32px 16px;font-family:Georgia,'Times New Roman',serif;color:#f2ede4">
  <table role="presentation" width="100%" style="max-width:440px;margin:0 auto;background:#161412;border:1px solid #2a2622;border-radius:16px"><tr><td style="padding:36px 32px;text-align:center">
    <div style="font-size:26px;letter-spacing:6px">SCAR</div>
    <div style="margin-top:6px;font:11px Arial,sans-serif;letter-spacing:3px;color:#c9a15a">MEN DESERVE FINE THINGS TOO</div>
    <p style="margin:32px 0 8px;font:15px Arial,sans-serif;color:#a39b8e">Your login code</p>
    <div style="font:600 38px 'Courier New',monospace;letter-spacing:10px;color:#c9a15a">${code}</div>
    <p style="margin:28px 0 0;font:13px Arial,sans-serif;color:#a39b8e">Valid for ${minutes} minutes. Never share this code with anyone.</p>
    <p style="margin:18px 0 0;font:12px Arial,sans-serif;color:#6b645b">Did not ask for this? You can safely ignore this email.</p>
  </td></tr></table></body></html>`;
  return { subject: `${code} is your Scar login code`, html, text };
}
