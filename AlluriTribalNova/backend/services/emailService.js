import nodemailer from "nodemailer";
import AppError from "../utils/appError.js";

export function assertMailConfigured() {
  const { MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASSWORD, MAIL_FROM } = process.env;
  const port = Number(MAIL_PORT);

  if (
    !MAIL_HOST ||
    !MAIL_USER ||
    !MAIL_PASSWORD ||
    !MAIL_FROM ||
    !Number.isInteger(port) ||
    port < 1
  ) {
    throw new AppError("SMTP is not configured for password-reset email", 503);
  }
}

function createTransporter() {
  const { MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASSWORD } = process.env;
  const port = Number(MAIL_PORT);
  assertMailConfigured();

  return nodemailer.createTransport({
    host: MAIL_HOST,
    port,
    secure: process.env.MAIL_SECURE === "true",
    auth: { user: MAIL_USER, pass: MAIL_PASSWORD },
  });
}

export async function sendPasswordResetEmail({ email, name, resetUrl }) {
  const transporter = createTransporter();
  const from = process.env.MAIL_FROM;

  await transporter.sendMail({
    from,
    to: email,
    subject: "Reset your TribalNova password",
    text: `Hello ${name},\n\nUse the link below to reset your TribalNova password. The link expires in 60 minutes.\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
  });
}

