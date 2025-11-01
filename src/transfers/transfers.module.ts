import { Module } from '@nestjs/common';
import { AuditModule } from 'src/audit/audit.module';
import { TransfersController } from './transfers.controller';
import { TransfersRepository } from './transfers.repository';
import { TransfersService } from './transfers.service';
import { ProviderSimulator } from './provider.simulator';

@Module({
  imports: [AuditModule],
  controllers: [TransfersController],
  providers: [TransfersService, TransfersRepository, ProviderSimulator],
})
export class TransfersModule {}
