import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-api-token'];

    // Validar que el token sea el correcto
    if (!token || token !== 'secret-token-2025') {
      throw new UnauthorizedException('Invalid or missing API token');
    }

    return true;
  }
}
