import { Router } from "express";
import {
  register,
  login,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
  getMe,
} from "../controllers/auth.controller";
import {
  validateRegister,
  validateLogin,
  validateVerifyEmail,
  validateRequestPasswordReset,
  validateResetPassword,
} from "../validators/auth.validator";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();

// Registro y autenticación
router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);

// Verificación de email
router.post("/verify-email", validateVerifyEmail, verifyEmail);

// Recuperación de contraseña
router.post("/request-password-reset", validateRequestPasswordReset, requestPasswordReset);
router.post("/reset-password", validateResetPassword, resetPassword);

// Obtener perfil del usuario autenticado
router.get("/me", requireAuth, getMe);

export default router;
