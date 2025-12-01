export interface RegisterDTO {
  email: string;
  password: string;
  nickname: string;
  firstName: string;
  lastName: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface VerifyEmailDTO {
  userId: number;
  code: string;
}

export interface RequestPasswordResetDTO {
  email: string;
}

export interface ResetPasswordDTO {
  userId: number;
  code: string;
  newPassword: string;
}

export interface AuthResponseDTO {
  user: {
    id: number;
    bleyderId: string;
    email: string;
    nickname: string;
    firstName: string;
    lastName: string;
    role: string;
    emailVerified: boolean;
    createdAt: Date;
  };
  token: string;
}
