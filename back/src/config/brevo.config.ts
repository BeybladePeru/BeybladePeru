import * as brevo from "@getbrevo/brevo";
import * as dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

let apiInstance: brevo.TransactionalEmailsApi | null = null;

export function getBrevoClient(): brevo.TransactionalEmailsApi {
  if (!apiInstance) {
    const apiKey = process.env.BREVO_API_KEY;
    
    if (!apiKey) {
      throw new Error("BREVO_API_KEY no está configurada en las variables de entorno");
    }

    apiInstance = new brevo.TransactionalEmailsApi();
    apiInstance.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, apiKey);
  }

  return apiInstance;
}

export const BREVO_CONFIG = {
  senderEmail: process.env.BREVO_SENDER_EMAIL,
  senderName: process.env.BREVO_SENDER_NAME,
} as const;

// Validación estricta: fallar si faltan configuraciones requeridas
if (!BREVO_CONFIG.senderEmail) {
  throw new Error("BREVO_SENDER_EMAIL no está configurada en las variables de entorno");
}

if (!BREVO_CONFIG.senderName) {
  throw new Error("BREVO_SENDER_NAME no está configurada en las variables de entorno");
}
