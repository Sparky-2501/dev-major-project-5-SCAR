import { NextResponse } from "next/server";
import { clientIp, createOtp, normEmail, OTP_MINUTES, sameOrigin, validEmail } from "@/lib/auth";
import { devOtpMode, mailOn, otpEmail, sendMail } from "@/lib/mailer";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  const { email: raw } = await req.json().catch(() => ({ email: "" }));
  const email = normEmail(String(raw ?? ""));
  if (!validEmail(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!mailOn() && !devOtpMode()) return NextResponse.json({ error: "Email login is not set up yet." }, { status: 503 });

  const r = await createOtp(email, clientIp(req));
  if (!r.ok) return NextResponse.json({ error: r.message, retryAfter: r.retryAfter }, { status: r.status });

  if (mailOn()) {
    try {
      const m = otpEmail(r.code, OTP_MINUTES);
      await sendMail(email, m.subject, m.html, m.text);
    } catch (e) {
      console.error("[auth] could not send OTP email:", e);
      return NextResponse.json({ error: "Could not send the email. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  }
  // development only: no mail key, so show the code instead of emailing it
  console.log(`[auth] DEV login code for ${email}: ${r.code}`);
  return NextResponse.json({ ok: true, devCode: r.code });
}
