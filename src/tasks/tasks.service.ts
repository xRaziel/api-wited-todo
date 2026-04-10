import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { Repository } from 'typeorm';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { RedisService } from 'src/redis/redis.service';
import { Logger } from '@nestjs/common';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    private redisService: RedisService
  ) {}

  async create(dto: CreateTaskDto, userId: string) {
    const task = this.taskRepo.create({
      ...dto,
      userId,
    });

    const saved = await this.taskRepo.save(task);

    await this.invalidateCache(userId);
    this.logger.log(`Tarea creada para el usuario ${userId}`);

    return saved;
  }

  async findAll(
    userId: string,
    status?: string,
    page = 1,
    limit = 10,
  ) {
    const cacheKey = `tasks:${userId}:${status || 'all'}:${page}:${limit}`;

    const cached = await this.redisService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const where: any = { userId };
    if (status) where.status = status;

    const [tasks, total] = await this.taskRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
    });

    const result = {
      data: tasks,
      total,
      page
    };

    await this.redisService.set(cacheKey, result, 60);

    return result;
  }

  async update(id: string, dto: UpdateTaskDto, userId: string) {
    const task = await this.taskRepo.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    if (task.userId !== userId) {
      throw new ForbiddenException('No tienes permisos para actualizar esta tarea');
    }

    Object.assign(task, dto);

    const updated = await this.taskRepo.save(task);

    await this.invalidateCache(userId);
    this.logger.log(`Tarea actualizada para el usuario ${userId}`);

    return updated;
  }

  async remove(id: string, userId: string) {
    const task = await this.taskRepo.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    if (task.userId !== userId) {
      throw new ForbiddenException('No tienes permisos para eliminar esta tarea');
    }

    await this.taskRepo.remove(task);

    await this.invalidateCache(userId);

    return { message: 'Tarea eliminada' };
  }

  private async invalidateCache(userId: string) {
    await this.redisService.del(`tasks:${userId}:all`);
    await this.redisService.del(`tasks:${userId}:PENDING`);
    await this.redisService.del(`tasks:${userId}:IN_PROGRESS`);
    await this.redisService.del(`tasks:${userId}:DONE`);
  }
}