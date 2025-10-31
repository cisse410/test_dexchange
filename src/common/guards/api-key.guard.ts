import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly validApiKeys = new Set(
    ['montestkey', 'anothertestkey', 'onemore', process.env.API_KEY].filter(
      Boolean,
    ),
  );
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API Key manquante');
    }

    if (!this.validApiKeys.has(apiKey as string)) {
      throw new ForbiddenException('API Key invalide');
    }
    return true;
  }
}
