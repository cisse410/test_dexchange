import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { AuditAction, AuditService } from 'src/audit/audit.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import {
  Transfer,
  TransferChannel,
  TransferStatus,
} from './entities/transfer.entity';
import { TransfersRepository } from './transfers.repository';

@Injectable()
export class TransfersService {
  /**
   * Injecter le TransfersRepository et AuditService
   */
  constructor(
    private readonly transfersRepository: TransfersRepository,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Calcule les frais selon la regle : 0.8%, min 100, max 1500
   */
  calculateFess(amount: number): number {
    const percentage = amount * 0.008; // 0.8%
    const fess = Math.ceil(percentage); // Arrondi au supérieur

    if (fess < 100) return 100;
    if (fess > 1500) return 1500;
    return fess;
  }

  /**
   * Cree un nouveau transfert
   */
  create(transferDto: CreateTransferDto): Transfer {
    // Calculer les frais
    const fees = this.calculateFess(transferDto.amount);
    const total = transferDto.amount + fees;

    // Creer le transfer
    const transfer: Transfer = {
      id: randomUUID(),
      reference: this.transfersRepository.getNewReference(),
      amount: transferDto.amount,
      currency: transferDto.currency,
      channel: transferDto.channel as TransferChannel,
      recipient: transferDto.recipient,
      metadata: transferDto.metadata,
      fees,
      total,
      status: TransferStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Sauvegarder -- in-memory
    this.transfersRepository.create(transfer);

    // Audit
    this.auditService.log(AuditAction.TRANSFER_CREATED, transfer.id, {
      reference: transfer.reference,
      amount: transfer.amount,
      total: transfer.total,
    });

    // retourner le transfere cree
    return transfer;
  }
}
