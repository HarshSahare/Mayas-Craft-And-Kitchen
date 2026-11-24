import { env } from "../../config/env";
import { resend } from "./resend.client";

export class ResendService {
  async send(params: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<void> {
    const { error } = await resend.emails.send({
      from: `Jiya from ${env.APP_NAME} <${env.RESEND_FROM_EMAIL}>`,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    if (error) {
      throw new Error(`Resend email delivery failed: ${error.message}`);
    }
  }
}
