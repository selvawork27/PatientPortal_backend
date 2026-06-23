import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = exception instanceof HttpException ? exception.getResponse() : { message: 'Internal server error' };
    const message =
      typeof payload === 'string'
        ? payload
        : Array.isArray((payload as any).message)
          ? (payload as any).message.join(', ')
          : (payload as any).message || 'Request failed';

    response.status(status).json({
      success: false,
      data: null,
      message,
    });
  }
}
