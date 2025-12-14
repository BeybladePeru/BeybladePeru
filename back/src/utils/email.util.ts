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

interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Valida formato de email según RFC 5322
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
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

  // Defaults: asegurar que siempre haya LOGO_URL y ACTION_URL (basado en FRONTEND_URL)
  const frontend = (process.env.FRONTEND_URL || "").replace(/\/$/, "");
  const defaults: Record<string, string> = {
    LOGO_URL: process.env.EMAIL_LOGO_URL || "https://via.placeholder.com/200x50/072146/ffffff?text=BeybladePeru",
    ACTION_URL: frontend || "http://localhost:3001",
    YEAR: new Date().getFullYear().toString(),
  };

  const allVars = { ...defaults, ...(variables || {}) };

  // Reemplazar variables en la plantilla
  Object.entries(allVars).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, "g");
    template = template.replace(regex, value);
  });

  return template;
}

/**
 * Envía un email usando Brevo con reintentos y validaciones
 * @param options - Opciones del email
 * @param retries - Número de reintentos en caso de fallo (default: 2)
 */
export async function sendEmail(
  options: EmailOptions,
  retries: number = 2
): Promise<SendEmailResult> {
  // Validar email destinatario
  if (!isValidEmail(options.to)) {
    console.error(`[ERROR] Email inválido: ${options.to}`);
    return { success: false, error: "Email destinatario inválido" };
  }

  // Validar que exista la plantilla
  const templatePath = path.join(__dirname, "..", "templates", "emails", `${options.templateName}.html`);
  if (!fs.existsSync(templatePath)) {
    console.error(`[ERROR] Plantilla no encontrada: ${options.templateName}`);
    return { success: false, error: "Plantilla de email no encontrada" };
  }

  let lastError: any;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const client = getBrevoClient();
      const htmlContent = loadTemplate(options.templateName, options.variables);

      const sendSmtpEmail = new brevo.SendSmtpEmail();
      
      // Configurar remitente
      sendSmtpEmail.sender = {
        email: BREVO_CONFIG.senderEmail!,
        name: BREVO_CONFIG.senderName!,
      };
      
      // Configurar destinatario
      sendSmtpEmail.to = [{ email: options.to }];
      
      // Configurar reply-to (importante para evitar spam)
      sendSmtpEmail.replyTo = {
        email: BREVO_CONFIG.senderEmail!,
        name: BREVO_CONFIG.senderName!,
      };
      
      sendSmtpEmail.subject = options.subject;
      sendSmtpEmail.htmlContent = htmlContent;
      
      // Headers adicionales para mejorar deliverability
      sendSmtpEmail.headers = {
        "X-Mailer": "BeybladePeru-System",
        "X-Priority": "3",
      };

      const response = await client.sendTransacEmail(sendSmtpEmail);
      
      // Log exitoso con messageId para tracking
      const messageId = (response as any).messageId || response.body?.messageId || "unknown";
      console.log(`[SUCCESS] Email Enviado | To: ${options.to} | Subject: ${options.subject} | MessageID: ${messageId}`);
      
      return { success: true, messageId };
      
    } catch (error: any) {
      lastError = error;
      const errorMessage = error.response?.body?.message || error.message || "Error desconocido";
      
      console.error(
        `[ERROR] Intento ${attempt + 1}/${retries + 1} | Error al enviar email a ${options.to}: ${errorMessage}`
      );
      
      // Si no es el último intento, esperar antes de reintentar
      if (attempt < retries) {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  // Todos los reintentos fallaron
  const finalError = lastError?.response?.body?.message || lastError?.message || "Error al enviar email";
  console.error(`[FAILED] Email Falló | To: ${options.to} | Error: ${finalError}`);
  
  return { success: false, error: finalError };
}

/**
 * Envía código de verificación de email
 * @throws Error si el código no es válido o el envío falla después de reintentos
 */
export async function sendVerificationCode(email: string, code: string): Promise<void> {
  // Validar código de 6 dígitos
  if (!/^\d{6}$/.test(code)) {
    throw new Error("Código de verificación inválido (debe ser 6 dígitos)");
  }
  
  const result = await sendEmail({
    to: email,
    subject: "Verifica tu cuenta - Federación Peruana de Beyblade",
    templateName: "verification-code",
    variables: {
      TITLE: "Verifica tu cuenta",
      MESSAGE: "Gracias por registrarte en la Federación Peruana de Beyblade. Por favor, usa el siguiente código para verificar tu cuenta:",
      CODE: code,
      YEAR: new Date().getFullYear().toString(),
    },
  });
  
  if (!result.success) {
    throw new Error(result.error || "No se pudo enviar el email de verificación");
  }
}

/**
 * Envía código de recuperación de contraseña
 * @throws Error si el código no es válido o el envío falla después de reintentos
 */
export async function sendPasswordResetCode(email: string, code: string): Promise<void> {
  // Validar código de 6 dígitos
  if (!/^\d{6}$/.test(code)) {
    throw new Error("Código de recuperación inválido (debe ser 6 dígitos)");
  }
  
  const result = await sendEmail({
    to: email,
    subject: "Recupera tu contraseña - Federación Peruana de Beyblade",
    templateName: "password-reset",
    variables: {
      TITLE: "Recupera tu contraseña",
      MESSAGE: "Has solicitado recuperar tu contraseña. Usa el siguiente código:",
      CODE: code,
      YEAR: new Date().getFullYear().toString(),
    },
  });
  
  if (!result.success) {
    throw new Error(result.error || "No se pudo enviar el email de recuperación");
  }
}

/**
 * Envía email de bienvenida
 * No lanza error si falla (email de bienvenida no es crítico)
 */
export async function sendWelcomeEmail(email: string, nickname: string): Promise<void> {
  const result = await sendEmail({
    to: email,
    subject: "Bienvenido a la Federación Peruana de Beyblade",
    templateName: "welcome",
    variables: {
      TITLE: `Bienvenido, ${nickname}`,
      MESSAGE: "Estamos emocionados de tenerte en nuestra comunidad de beybladers.",
      YEAR: new Date().getFullYear().toString(),
    },
  });
  
  // Log pero no lanzar error (email de bienvenida no es crítico)
  if (!result.success) {
    console.warn(`[WARNING] No se pudo enviar email de bienvenida a ${email}: ${result.error}`);
  }
}
