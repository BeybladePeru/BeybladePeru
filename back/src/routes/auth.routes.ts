import { Router } from "express";
import {
  register,
  login,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
  getMe,
  resendVerificationCode,
  changeUnverifiedEmail,
} from "../controllers/auth.controller";
import {
  validateRegister,
  validateLogin,
  validateVerifyEmail,
  validateRequestPasswordReset,
  validateResetPassword,
  validateChangeUnverifiedEmail,
} from "../validators/auth.validator";
import { requireAuth } from "../middlewares/auth.middleware";
import { rateLimitResendCode, rateLimitAuth } from "../middlewares/rate-limit.middleware";

const router = Router();

// Registro y autenticación con rate limiting
router.post("/register", rateLimitAuth, validateRegister, register);
router.post("/login", rateLimitAuth, validateLogin, login);

// Verificación de email
router.post("/verify-email", validateVerifyEmail, verifyEmail);
router.post("/resend-verification", rateLimitResendCode, resendVerificationCode);
router.post("/change-unverified-email", validateChangeUnverifiedEmail, changeUnverifiedEmail);

// Recuperación de contraseña con rate limiting
router.post("/request-password-reset", rateLimitAuth, validateRequestPasswordReset, requestPasswordReset);
router.post("/reset-password", validateResetPassword, resetPassword);

// Obtener perfil del usuario autenticado
router.get("/me", requireAuth, getMe);

export default router;
