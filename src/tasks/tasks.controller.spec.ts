import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

describe('TasksController', () => {
  let controller: TasksController;
  let tasksService: {
    create: jest.Mock;
    findAll: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  beforeEach(async () => {
    tasksService = {
      create: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: tasksService,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call tasksService.create with dto and user id', async () => {
      const dto: CreateTaskDto = {
        title: 'Nueva tarea',
        description: 'Descripción de prueba',
      };
      const user = { userId: 'user-123' };
      const expectedResult = { id: 'task-1', ...dto, userId: user.userId };
      tasksService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto, user);

      expect(tasksService.create).toHaveBeenCalledWith(dto, user.userId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAll', () => {
    it('should call tasksService.findAll with query parameters converted to numbers', async () => {
      const user = { userId: 'user-123' };
      const expectedResult = { data: [], total: 0, page: 2 };
      tasksService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(user, 'DONE', 2, 5);

      expect(tasksService.findAll).toHaveBeenCalledWith(user.userId, 'DONE', 2, 5);
      expect(result).toEqual(expectedResult);
    });

    it('should call tasksService.findAll with default page and limit when not provided', async () => {
      const user = { userId: 'user-123' };
      const expectedResult = { data: [], total: 0, page: 1 };
      tasksService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(user);

      expect(tasksService.findAll).toHaveBeenCalledWith(user.userId, undefined, 1, 10);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should call tasksService.update with id, dto and user id', async () => {
      const id = 'task-1';
      const dto: UpdateTaskDto = {
        title: 'Tarea actualizada',
      };
      const user = { userId: 'user-123' };
      const expectedResult = { id, ...dto, userId: user.userId };
      tasksService.update.mockResolvedValue(expectedResult);

      const result = await controller.update(id, dto, user);

      expect(tasksService.update).toHaveBeenCalledWith(id, dto, user.userId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should call tasksService.remove with id and user id', async () => {
      const id = 'task-1';
      const user = { userId: 'user-123' };
      const expectedResult = { message: 'Tarea eliminada' };
      tasksService.remove.mockResolvedValue(expectedResult);

      const result = await controller.remove(id, user);

      expect(tasksService.remove).toHaveBeenCalledWith(id, user.userId);
      expect(result).toEqual(expectedResult);
    });
  });
});
