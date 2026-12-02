export type OtpDelivery =
  { channel: "preview"; demoCode: string } | { channel: "email" };

export class OtpDeliveryError extends Error {}

/**
 * Preview builds show the code on screen. When a Resend key is present the
 * code is emailed instead and never returned to the browser.
 */
export async function deliverOtp(
  email: string,
  code: string,
): Promise<OtpDelivery> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const preview = process.env.DEMO_OTP !== "false";

  if (!apiKey) {
    if (!preview) {
      throw new OtpDeliveryError("Email delivery is not configured.");
    }
    return { channel: "preview", demoCode: code };
  }

  const from = process.env.EMAIL_FROM?.trim();
  if (!from) {
    throw new OtpDeliveryError(
      "EMAIL_FROM must be set when RESEND_API_KEY is used.",
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: email,
      subject: "Your War Room code",
      text: `Your War Room code is ${code}. It expires in five minutes.`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend responded with ${response.status}.`);
  }

  return { channel: "email" };
}
