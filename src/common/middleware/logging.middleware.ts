import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const startTime = Date.now();

    // Cuando termine la respuesta, imprimir el log
    res.on('finish', () => {
      const { statusCode } = res;
      const responseTime = Date.now() - startTime;

      // Log con información de la petición
      console.log(
        `[${new Date().toISOString()}] ${method} ${originalUrl} ${statusCode} ${responseTime}ms`
      );
    });

    next();
  }
}
