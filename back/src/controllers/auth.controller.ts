import { Request, Response, NextFunction } from "express";
import { RegisterDTO, LoginDTO, VerifyEmailDTO, RequestPasswordResetDTO, ResetPasswordDTO, AuthResponseDTO } from "../dtos/auth.dto";
import { createUser, getUserByEmail } from "../../database/src/services/user.service";
import { createVerificationToken, validateVerificationCode, verifyUserEmail } from "../../database/src/services/verification.service";
import { hashPassword, comparePassword } from "../utils/bcrypt.util";
import { generateToken } from "../utils/jwt.util";
import { sendVerificationCode, sendPasswordResetCode, sendWelcomeEmail } from "../utils/email.util";
import { prisma } from "../../database/src/lib/prisma";

/**
 * Registrar nuevo usuario
 */
export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data: RegisterDTO = req.body;

    // Verificar si el email ya existe
    const existingUser = await getUserByEmail(data.email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "El email ya está registrado",
      });
    }

    // Verificar si el nickname ya existe
    const existingNickname = await prisma.user.findFirst({
      where: { nickname: data.nickname },
    });
    if (existingNickname) {
      return res.status(400).json({
        success: false,
        error: "El nickname ya está en uso",
      });
    }

    // Hashear contraseña
    const hashedPassword = await hashPassword(data.password);
    
    console.log('[REGISTRO] Email:', data.email);
    console.log('[REGISTRO] Contraseña original:', data.password);
    console.log('[REGISTRO] Hash generado (longitud):', hashedPassword.length);
    console.log('[REGISTRO] Hash generado:', hashedPassword);

    // Crear usuario
    const user = await createUser({
      email: data.email,
      password: hashedPassword,
      nickname: data.nickname,
      firstName: data.firstName,
      lastName: data.lastName,
    });

    // Crear token de verificación
    const verificationToken = await createVerificationToken(user.id, "EMAIL_VERIFICATION");

    // Enviar email de verificación
    await sendVerificationCode(user.email, verificationToken.code);

    // Generar JWT
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    // Respuesta
    const response: AuthResponseDTO = {
      user: {
        id: user.id,
        bleyderId: user.bleyderId,
        email: user.email,
        nickname: user.nickname,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
      token,
    };

    res.status(201).json({
      success: true,
      data: response,
      message: "Usuario registrado. Por favor verifica tu email.",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Login de usuario
 */
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data: LoginDTO = req.body;

    console.log('[LOGIN] Intento de login para:', data.email);
    console.log('[LOGIN] Contraseña proporcionada:', data.password);

    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });
    
    if (!user) {
      console.log('[LOGIN] Usuario no encontrado');
      return res.status(401).json({
        success: false,
        error: "Credenciales inválidas",
      });
    }

    console.log('[LOGIN] Usuario encontrado, hash en DB:', user.password);
    console.log('[LOGIN] Hash length:', user.password.length);

    // Verificar contraseña
    const isPasswordValid = await comparePassword(data.password, user.password);
    
    console.log('[LOGIN] Resultado de comparePassword:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('[LOGIN] Contraseña inválida');
      return res.status(401).json({
        success: false,
        error: "Credenciales inválidas",
      });
    }

    console.log('[LOGIN] Login exitoso para:', user.email);

    // Generar JWT
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    // Respuesta
    const response: AuthResponseDTO = {
      user: {
        id: user.id,
        bleyderId: user.bleyderId,
        email: user.email,
        nickname: user.nickname,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
      token,
    };

    res.json({
      success: true,
      data: response,
      message: "Login exitoso",
    });
  } catch (error) {
    console.error('[LOGIN] Error en login:', error);
    next(error);
  }
}

/**
 * Verificar email con código
 */
export async function verifyEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const data: VerifyEmailDTO = req.body;

    // Verificar email del usuario (valida código internamente)
    const isValid = await verifyUserEmail(data.userId, data.code);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: "Código inválido o expirado",
      });
    }

    // Enviar email de bienvenida
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (user) {
      await sendWelcomeEmail(user.email, user.nickname);
    }

    res.json({
      success: true,
      message: "Email verificado exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Solicitar código de reseteo de contraseña
 */
export async function requestPasswordReset(req: Request, res: Response, next: NextFunction) {
  try {
    const data: RequestPasswordResetDTO = req.body;

    // Buscar usuario
    const user = await getUserByEmail(data.email);
    if (!user) {
      // Por seguridad, no revelamos si el email existe
      return res.json({
        success: true,
        message: "Si el email existe, recibirás un código de recuperación",
      });
    }

    // Crear token de reseteo
    const resetToken = await createVerificationToken(user.id, "PASSWORD_RESET");

    // Enviar email
    await sendPasswordResetCode(user.email, resetToken.code);

    res.json({
      success: true,
      message: "Si el email existe, recibirás un código de recuperación",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Resetear contraseña con código
 */
export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const data: ResetPasswordDTO = req.body;

    // Buscar usuario por email
    const user = await getUserByEmail(data.email);
    if (!user) {
      return res.status(400).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    // Validar código
    const isValid = await validateVerificationCode(user.id, data.code, "PASSWORD_RESET");
    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: "Código inválido o expirado",
      });
    }

    // Hashear nueva contraseña
    const hashedPassword = await hashPassword(data.newPassword);

    // Actualizar contraseña
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    res.json({
      success: true,
      message: "Contraseña actualizada exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtener perfil del usuario autenticado
 */
export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "No autenticado",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        bleyderId: true,
        email: true,
        nickname: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Reenviar código de verificación de email
 */
export async function resendVerificationCode(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "ID de usuario requerido",
      });
    }

    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        error: "El email ya está verificado",
      });
    }

    // Crear nuevo token de verificación
    const verificationToken = await createVerificationToken(user.id, "EMAIL_VERIFICATION");

    // Enviar email de verificación
    await sendVerificationCode(user.email, verificationToken.code);

    res.json({
      success: true,
      message: "Código de verificación reenviado",
    });
  } catch (error) {
    next(error);
  }
}

