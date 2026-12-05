import "server-only";

import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | undefined;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  if (!host || !Number.isInteger(port)) {
    throw new Error("SMTP_HOST and SMTP_PORT must be set (see .env.example).");
  }

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
  });
  return transporter;
}

export async function sendLoginCodeEmail(to: string, code: string, validForMinutes: number): Promise<void> {
  const from = process.env.MAIL_FROM;
  if (!from) {
    throw new Error("MAIL_FROM is not set (see .env.example).");
  }

  await getTransporter().sendMail({
    from,
    to,
    subject: `Twój kod logowania: ${code}`,
    text: [
      "Dzień dobry,",
      "",
      `Twój kod logowania do Wyceniacza: ${code}`,
      `Kod jest ważny przez ${validForMinutes} minut.`,
      "",
      "Jeśli to nie Ty próbujesz się zalogować, zignoruj tę wiadomość.",
    ].join("\n"),
  });
}
