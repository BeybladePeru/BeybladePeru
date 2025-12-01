import * as brevo from "@getbrevo/brevo";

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
  senderEmail: process.env.BREVO_SENDER_EMAIL || "noreply@beybladeperu.com",
  senderName: process.env.BREVO_SENDER_NAME || "BeybladePeru",
} as const;
