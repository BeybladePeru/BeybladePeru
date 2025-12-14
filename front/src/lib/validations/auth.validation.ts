/**
 * Validaciones para formularios de autenticación
 * Centraliza la lógica de validación siguiendo el principio Single Responsibility
 */

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * Valida formato de email usando expresión regular RFC 5322
 */
export function validateEmail(email: string): ValidationError | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email) {
    return { field: "email", message: "El email es requerido" };
  }
  
  if (!emailRegex.test(email)) {
    return { field: "email", message: "Formato de email inválido" };
  }
  
  return null;
}

/**
 * Valida contraseña según política de seguridad
 * Mínimo 8 caracteres, al menos una letra y un número
 */
export function validatePassword(password: string): ValidationError | null {
  if (!password) {
    return { field: "password", message: "La contraseña es requerida" };
  }
  
  if (password.length < 8) {
    return { field: "password", message: "La contraseña debe tener al menos 8 caracteres" };
  }
  
  if (!/[a-zA-Z]/.test(password)) {
    return { field: "password", message: "La contraseña debe contener al menos una letra" };
  }
  
  if (!/\d/.test(password)) {
    return { field: "password", message: "La contraseña debe contener al menos un número" };
  }
  
  return null;
}

/**
 * Valida nickname (sin espacios, mínimo 3 caracteres)
 */
export function validateNickname(nickname: string): ValidationError | null {
  if (!nickname) {
    return { field: "nickname", message: "El nickname es requerido" };
  }
  
  if (nickname.length < 3) {
    return { field: "nickname", message: "El nickname debe tener al menos 3 caracteres" };
  }
  
  if (nickname.length > 20) {
    return { field: "nickname", message: "El nickname no puede exceder 20 caracteres" };
  }
  
  if (/\s/.test(nickname)) {
    return { field: "nickname", message: "El nickname no puede contener espacios" };
  }
  
  if (!/^[a-zA-Z0-9_-]+$/.test(nickname)) {
    return { field: "nickname", message: "El nickname solo puede contener letras, números, guiones y guiones bajos" };
  }
  
  return null;
}

/**
 * Valida nombre y apellido
 */
export function validateName(name: string, fieldName: string): ValidationError | null {
  if (!name) {
    return { field: fieldName, message: `${fieldName === "firstName" ? "El nombre" : "El apellido"} es requerido` };
  }
  
  if (name.length < 2) {
    return { field: fieldName, message: `${fieldName === "firstName" ? "El nombre" : "El apellido"} debe tener al menos 2 caracteres` };
  }
  
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name)) {
    return { field: fieldName, message: `${fieldName === "firstName" ? "El nombre" : "El apellido"} solo puede contener letras` };
  }
  
  return null;
}

/**
 * Valida formulario de login completo
 */
export function validateLoginForm(email: string, password: string): ValidationResult {
  const errors: ValidationError[] = [];
  
  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);
  
  const passwordError = validatePassword(password);
  if (passwordError) errors.push(passwordError);
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Valida formulario de registro completo
 */
export function validateRegisterForm(
  email: string,
  password: string,
  confirmPassword: string,
  nickname: string,
  firstName: string,
  lastName: string
): ValidationResult {
  const errors: ValidationError[] = [];
  
  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);
  
  const passwordError = validatePassword(password);
  if (passwordError) errors.push(passwordError);

  // Confirm password
  if (!confirmPassword) {
    errors.push({ field: "confirmPassword", message: "La confirmación de contraseña es requerida" });
  } else if (password !== confirmPassword) {
    errors.push({ field: "confirmPassword", message: "Las contraseñas no coinciden" });
  }
  
  const nicknameError = validateNickname(nickname);
  if (nicknameError) errors.push(nicknameError);
  
  const firstNameError = validateName(firstName, "firstName");
  if (firstNameError) errors.push(firstNameError);
  
  const lastNameError = validateName(lastName, "lastName");
  if (lastNameError) errors.push(lastNameError);
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
