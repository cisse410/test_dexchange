import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TransfersModule } from './transfers/transfers.module';
import { AuditService } from './audit/audit.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TransfersModule,
  ],
  providers: [AuditService],
})
export class AppModule {}
