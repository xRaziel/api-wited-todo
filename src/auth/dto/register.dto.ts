import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @Matches(
    /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])(?=.*[a-zA-Z0-9]).+$/,
    {
      message:
        'La contraseña debe contener al menos una letra mayúscula, un carácter especial y al menos 6 caracteres en total.',
    },
  )
  password: string;
}