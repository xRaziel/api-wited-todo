import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => { //Se deja data para que sea compatible con otros casos de uso, aunque no se use aquí
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);