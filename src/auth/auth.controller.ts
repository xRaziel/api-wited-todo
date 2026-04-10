import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar un nuevo usuario' })
  @ApiParam({ name: 'email', description: 'Correo electrónico del usuario', example: 'test@example.com' })
  @ApiParam({ name: 'password', description: 'Contraseña del usuario', example: 'Password1.' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto.email, dto.password);
  }

  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiParam({ name: 'email', description: 'Correo electrónico del usuario', example: 'test@example.com' })
  @ApiParam({ name: 'password', description: 'Contraseña del usuario', example: 'Password1.' })

  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }
}