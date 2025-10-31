import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';

@Controller('transfers')
@UseGuards(ApiKeyGuard)
@ApiSecurity('api-key')
export class TransfersController {
  @Get('/test')
  sayHello(): string {
    return 'Une route simple pour tester le guard';
  }
}
