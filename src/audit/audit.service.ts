import { Injectable, Logger } from '@nestjs/common';

export enum AuditAction {
  TRANSFER_CREATED = 'TRANSFER_CREATED',
  TRANSFER_PROCESSING = 'TRANSFER_PROCESSING',
  TRANSFER_SUCCESS = 'TRANSFER_SUCCESS',
  TRANSFER_FAILED = 'TRANSFER_FAILED',
  TRANSFER_CANCELED = 'TRANSFER_CANCELED',
}
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);
  log(
    action: AuditAction,
    tranfertId: string,
    metadata?: Record<string, unknown>,
  ) {
    this.logger.log({
      timestamp: new Date().toISOString(),
      action,
      tranferId: tranfertId,
      metadata,
    });
  }
}
