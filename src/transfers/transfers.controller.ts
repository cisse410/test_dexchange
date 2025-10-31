import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';
import { AuditAction, AuditService } from 'src/audit/audit.service';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';

@Controller('transfers')
@UseGuards(ApiKeyGuard)
@ApiSecurity('api-key')
export class TransfersController {
  constructor(private readonly auditService: AuditService) {}

  @Get('/test')
  sayHello(): string {
    this.auditService.log(AuditAction.TRANSFER_CREATED, 'test-transfer-456', {
      message: "Test du systeme d'audit",
      source: 'enpoint test',
    });
    return 'Une route simple pour tester le guard';
  }
}
