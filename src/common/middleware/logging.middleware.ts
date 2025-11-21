import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const startTime = Date.now();

    // Capturar el código de estado cuando la respuesta termine
    res.on('finish', () => {
      const { statusCode } = res;
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // Determinar el color según el código de estado
      const statusColor = this.getStatusColor(statusCode);
      
      console.log(
        `[${new Date().toISOString()}] ` +
        `\x1b[36m${method}\x1b[0m ` + // Cyan para el método
        `${originalUrl} ` +
        `${statusColor}${statusCode}\x1b[0m ` + // Color según status
        `\x1b[33m${responseTime}ms\x1b[0m` // Amarillo para el tiempo
      );
    });

    next();
  }

  private getStatusColor(statusCode: number): string {
    if (statusCode >= 200 && statusCode < 300) {
      return '\x1b[32m'; // Verde para 2xx
    } else if (statusCode >= 300 && statusCode < 400) {
      return '\x1b[36m'; // Cyan para 3xx
    } else if (statusCode >= 400 && statusCode < 500) {
      return '\x1b[33m'; // Amarillo para 4xx
    } else {
      return '\x1b[31m'; // Rojo para 5xx
    }
  }
}
