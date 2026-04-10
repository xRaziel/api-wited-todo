import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: { findByEmail: jest.Mock; create: jest.Mock };
  let jwtService: { sign: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };

    jwtService = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: usersService,
        },
        {
          provide: JwtService,
          useValue: jwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user and return a token', async () => {
      const email = 'test@example.com';
      const password = 'Password1.';
      const hashedPassword = 'hashed-password';
      const user = { id: 'user-1', email, password: hashedPassword };
      const expectedToken = { access_token: 'jwt-token' };

      usersService.findByEmail.mockResolvedValue(null);
      const hashSpy = bcrypt.hash as jest.Mock;
      hashSpy.mockResolvedValue(hashedPassword);
      usersService.create.mockResolvedValue(user);
      jwtService.sign.mockReturnValue(expectedToken.access_token);

      const result = await service.register(email, password);

      expect(usersService.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(usersService.create).toHaveBeenCalledWith(email, hashedPassword);
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: user.id, email: user.email });
      expect(result).toEqual(expectedToken);
    });

    it('should throw ConflictException when email already exists', async () => {
      usersService.findByEmail.mockResolvedValue({ id: 'user-1', email: 'test@example.com', password: 'hash' });

      await expect(service.register('test@example.com', 'Password1.')).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should login a user and return a token', async () => {
      const email = 'test@example.com';
      const password = 'Password1.';
      const user = { id: 'user-1', email, password: 'hashed-password' };
      const expectedToken = { access_token: 'jwt-token' };

      usersService.findByEmail.mockResolvedValue(user);
      const compareSpy = bcrypt.compare as jest.Mock;
      compareSpy.mockResolvedValue(true);
      jwtService.sign.mockReturnValue(expectedToken.access_token);

      const result = await service.login(email, password);

      expect(usersService.findByEmail).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, user.password);
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: user.id, email: user.email });
      expect(result).toEqual(expectedToken);
    });

    it('should throw UnauthorizedException when email is not registered', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(service.login('test@example.com', 'Password1.')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const user = { id: 'user-1', email: 'test@example.com', password: 'hashed-password' };
      usersService.findByEmail.mockResolvedValue(user);
      const compareSpy = bcrypt.compare as jest.Mock;
      compareSpy.mockResolvedValue(false);

      await expect(service.login('test@example.com', 'Password1.')).rejects.toThrow(UnauthorizedException);
    });
  });
});
