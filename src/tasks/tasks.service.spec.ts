import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task, TaskStatus } from './entities/task.entity';
import { RedisService } from 'src/redis/redis.service';

describe('TasksService', () => {
  let service: TasksService;
  let taskRepo: {
    create: jest.Mock;
    save: jest.Mock;
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };
  let redisService: {
    get: jest.Mock;
    set: jest.Mock;
    del: jest.Mock;
  };

  beforeEach(async () => {
    taskRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };

    redisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: taskRepo,
        },
        {
          provide: RedisService,
          useValue: redisService,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task, save it, invalidate cache and return saved task', async () => {
      const dto = { title: 'Tarea 1', description: 'Prueba' };
      const userId = 'user-123';
      const createdTask = { ...dto, userId };
      const savedTask = { id: 'task-1', ...createdTask };

      taskRepo.create.mockReturnValue(createdTask);
      taskRepo.save.mockResolvedValue(savedTask);
      redisService.del.mockResolvedValue(undefined);

      const result = await service.create(dto, userId);

      expect(taskRepo.create).toHaveBeenCalledWith({ ...dto, userId });
      expect(taskRepo.save).toHaveBeenCalledWith(createdTask);
      expect(redisService.del).toHaveBeenCalledTimes(4);
      expect(result).toEqual(savedTask);
    });
  });

  describe('findAll', () => {
    it('should return cached result when cache exists', async () => {
      const userId = 'user-123';
      const cachedResult = { data: [{ id: 'task-1' }], total: 1, page: 1 };
      redisService.get.mockResolvedValue(cachedResult);

      const result = await service.findAll(userId, TaskStatus.DONE, 1, 10);

      expect(redisService.get).toHaveBeenCalledWith('tasks:user-123:DONE:1:10');
      expect(taskRepo.findAndCount).not.toHaveBeenCalled();
      expect(redisService.set).not.toHaveBeenCalled();
      expect(result).toEqual(cachedResult);
    });

    it('should query repository and cache the result when cache misses', async () => {
      const userId = 'user-123';
      const queryResult = [[{ id: 'task-1' }], 1];
      const expected = { data: [{ id: 'task-1' }], total: 1, page: 2 };

      redisService.get.mockResolvedValue(null);
      taskRepo.findAndCount.mockResolvedValue(queryResult);
      redisService.set.mockResolvedValue(undefined);

      const result = await service.findAll(userId, undefined, 2, 5);

      expect(redisService.get).toHaveBeenCalledWith('tasks:user-123:all:2:5');
      expect(taskRepo.findAndCount).toHaveBeenCalledWith({
        where: { userId },
        skip: 5,
        take: 5,
      });
      expect(redisService.set).toHaveBeenCalledWith('tasks:user-123:all:2:5', expected, 60);
      expect(result).toEqual(expected);
    });
  });

  describe('update', () => {
    it('should update the task and invalidate cache when the user owns it', async () => {
      const task = { id: 'task-1', title: 'Old', userId: 'user-123' };
      const dto = { title: 'New' };
      const userId = 'user-123';
      const updatedTask = { ...task, ...dto };

      taskRepo.findOne.mockResolvedValue(task);
      taskRepo.save.mockResolvedValue(updatedTask);
      redisService.del.mockResolvedValue(undefined);

      const result = await service.update(task.id, dto, userId);

      expect(taskRepo.findOne).toHaveBeenCalledWith({ where: { id: task.id } });
      expect(taskRepo.save).toHaveBeenCalledWith(updatedTask);
      expect(redisService.del).toHaveBeenCalledTimes(4);
      expect(result).toEqual(updatedTask);
    });

    it('should throw NotFoundException when the task does not exist', async () => {
      taskRepo.findOne.mockResolvedValue(undefined);

      await expect(service.update('task-1', { title: 'New' }, 'user-123')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when the user does not own the task', async () => {
      const task = { id: 'task-1', title: 'Old', userId: 'other-user' };
      taskRepo.findOne.mockResolvedValue(task);

      await expect(service.update(task.id, { title: 'New' }, 'user-123')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should remove the task and invalidate cache when the user owns it', async () => {
      const task = { id: 'task-1', title: 'Tarea', userId: 'user-123' };
      const userId = 'user-123';

      taskRepo.findOne.mockResolvedValue(task);
      taskRepo.remove.mockResolvedValue(undefined);
      redisService.del.mockResolvedValue(undefined);

      const result = await service.remove(task.id, userId);

      expect(taskRepo.findOne).toHaveBeenCalledWith({ where: { id: task.id } });
      expect(taskRepo.remove).toHaveBeenCalledWith(task);
      expect(redisService.del).toHaveBeenCalledTimes(4);
      expect(result).toEqual({ message: 'Tarea eliminada' });
    });

    it('should throw NotFoundException when the task does not exist', async () => {
      taskRepo.findOne.mockResolvedValue(undefined);

      await expect(service.remove('task-1', 'user-123')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when the user does not own the task', async () => {
      const task = { id: 'task-1', title: 'Tarea', userId: 'other-user' };
      taskRepo.findOne.mockResolvedValue(task);

      await expect(service.remove(task.id, 'user-123')).rejects.toThrow(ForbiddenException);
    });
  });
});
