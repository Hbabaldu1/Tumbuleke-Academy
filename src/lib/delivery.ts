import "server-only";

async function sendTwilioSms(to: string, body: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!accountSid || !authToken || !from) throw new Error("SMS delivery is not configured.");
  const form = new URLSearchParams({ To: to, From: from, Body: body });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
    cache: "no-store",
  });
  if (!response.ok) throw new Error("SMS delivery failed.");
}

export async function deliverPhoneCode(phone: string, code: string) {
  if (process.env.NODE_ENV !== "production" && (process.env.SMS_PROVIDER ?? "development") === "development") {
    console.info(`[development SMS] to=${phone} verification code=${code}`);
    return;
  }
  if (process.env.SMS_PROVIDER !== "twilio") throw new Error("A production SMS provider must be configured.");
  await sendTwilioSms(phone, `Your Tumbuleke Academy verification code is ${code}. It expires in 10 minutes.`);
}

export async function deliverPasswordReset(input: { email?: string | null; phone: string; url: string }) {
  const { email, phone, url } = input;
  const resendKey = process.env.RESEND_API_KEY;
  const mailFrom = process.env.MAIL_FROM;
  if (email && resendKey && mailFrom) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: mailFrom, to: [email], subject: "Reset your Tumbuleke Academy password", html: `<p>Use this link to reset your password. It expires in one hour.</p><p><a href="${url}">Reset password</a></p>` }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Email delivery failed.");
    return;
  }
  if (process.env.NODE_ENV !== "production" && (process.env.SMS_PROVIDER ?? "development") === "development") {
    console.info(`[development recovery] to=${email || phone} reset link=${url}`);
    return;
  }
  if (process.env.SMS_PROVIDER !== "twilio") throw new Error("A recovery delivery provider must be configured.");
  await sendTwilioSms(phone, `Reset your Tumbuleke Academy password using this link: ${url}`);
}
