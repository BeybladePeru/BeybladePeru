import * as brevo from "@getbrevo/brevo";
import * as fs from "fs";
import * as path from "path";
import { getBrevoClient, BREVO_CONFIG } from "../config/brevo.config";

interface EmailOptions {
  to: string;
  subject: string;
  templateName: string;
  variables: Record<string, string>;
}

/**
 * Lee una plantilla HTML y reemplaza las variables
 */
function loadTemplate(templateName: string, variables: Record<string, string>): string {
  const templatePath = path.join(__dirname, "..", "templates", "emails", `${templateName}.html`);
  
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Plantilla de email no encontrada: ${templateName}`);
  }

  let template = fs.readFileSync(templatePath, "utf-8");

  // Reemplazar variables en la plantilla
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, "g");
    template = template.replace(regex, value);
  });

  // Agregar año actual si no está especificado
  if (!variables.YEAR) {
    template = template.replace(/{{YEAR}}/g, new Date().getFullYear().toString());
  }

  return template;
}

/**
 * Envía un email usando Brevo
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  try {
    const client = getBrevoClient();
    const htmlContent = loadTemplate(options.templateName, options.variables);

    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.sender = {
      email: BREVO_CONFIG.senderEmail,
      name: BREVO_CONFIG.senderName,
    };
    sendSmtpEmail.to = [{ email: options.to }];
    sendSmtpEmail.subject = options.subject;
    sendSmtpEmail.htmlContent = htmlContent;

    await client.sendTransacEmail(sendSmtpEmail);
    console.log(`✅ Email enviado a ${options.to}: ${options.subject}`);
  } catch (error) {
    console.error("❌ Error al enviar email:", error);
    throw new Error("No se pudo enviar el email");
  }
}

/**
 * Envía código de verificación de email
 */
export async function sendVerificationCode(email: string, code: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: "Verifica tu cuenta - BeybladePeru",
    templateName: "verification-code",
    variables: {
      TITLE: "Verifica tu cuenta",
      MESSAGE: "Gracias por registrarte en BeybladePeru. Por favor, usa el siguiente código para verificar tu cuenta:",
      CODE: code,
      YEAR: new Date().getFullYear().toString(),
    },
  });
}

/**
 * Envía código de recuperación de contraseña
 */
export async function sendPasswordResetCode(email: string, code: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: "Recupera tu contraseña - BeybladePeru",
    templateName: "password-reset",
    variables: {
      TITLE: "Recupera tu contraseña",
      MESSAGE: "Has solicitado recuperar tu contraseña. Usa el siguiente código:",
      CODE: code,
      YEAR: new Date().getFullYear().toString(),
    },
  });
}

/**
 * Envía email de bienvenida
 */
export async function sendWelcomeEmail(email: string, nickname: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: "¡Bienvenido a BeybladePeru!",
    templateName: "welcome",
    variables: {
      TITLE: `¡Bienvenido, ${nickname}!`,
      MESSAGE: "Estamos emocionados de tenerte en nuestra comunidad de beybladers.",
      YEAR: new Date().getFullYear().toString(),
    },
  });
}
