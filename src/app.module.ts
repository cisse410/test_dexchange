import { Module } from '@nestjs/common';
import { TransfersModule } from './transfers/transfers.module';
import { AuditService } from './audit/audit.service';

@Module({
  imports: [TransfersModule],
  providers: [AuditService],
})
export class AppModule {}
