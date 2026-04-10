import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let userRepo: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };

  beforeEach(async () => {
    userRepo = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepo,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByEmail', () => {
    it('should return a user when email exists', async () => {
      const user = { id: 'user-1', email: 'test@example.com', password: 'hash' };
      userRepo.findOne.mockResolvedValue(user);

      const result = await service.findByEmail('test@example.com');

      expect(userRepo.findOne).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
      expect(result).toEqual(user);
    });
  });

  describe('create', () => {
    it('should create and save a user', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      const created = { email, password };
      const saved = { id: 'user-1', email, password };

      userRepo.create.mockReturnValue(created);
      userRepo.save.mockResolvedValue(saved);

      const result = await service.create(email, password);

      expect(userRepo.create).toHaveBeenCalledWith({ email, password });
      expect(userRepo.save).toHaveBeenCalledWith(created);
      expect(result).toEqual(saved);
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      const user = { id: 'user-1', email: 'test@example.com', password: 'hash' };
      userRepo.findOne.mockResolvedValue(user);

      const result = await service.findById('user-1');

      expect(userRepo.findOne).toHaveBeenCalledWith({ where: { id: 'user-1' } });
      expect(result).toEqual(user);
    });
  });
});
