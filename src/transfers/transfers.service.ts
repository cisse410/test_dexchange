import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { AuditAction, AuditService } from 'src/audit/audit.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import {
  Transfer,
  TransferChannel,
  TransferStatus,
} from './entities/transfer.entity';
import { TransfersRepository } from './transfers.repository';
import { QueryTransfersDto } from './dto/query-transfers.dto';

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

  /**
   * Récupère la liste des transferts avec filtres et pagination
   */
  findAll(query: QueryTransfersDto) {
    // Recuperer tous les transferts et les convertir en tableau
    let transfers = Array.from(this.transfersRepository.findAll().values());

    // Appliquer les filtres
    if (query.status) {
      transfers = transfers.filter((t) => t.status === query.status);
    }

    if (query.channel) {
      transfers = transfers.filter((t) => t.channel === query.channel);
    }

    if (query.minAmount !== undefined) {
      transfers = transfers.filter((t) => t.amount >= query.minAmount!);
    }

    if (query.maxAmount !== undefined) {
      transfers = transfers.filter((t) => t.amount <= query.maxAmount!);
    }

    if (query.q) {
      const searchTerm = query.q.toLowerCase();
      transfers = transfers.filter(
        (t) =>
          t.reference.toLowerCase().includes(searchTerm) ||
          t.recipient.name.toLowerCase().includes(searchTerm),
      );
    }

    // Trier par date de creation (du plus recent au plus ancien)
    transfers.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // Pagination cursor-based
    let startIndex = 0;

    // Si un cursor est fourni, trouver la position
    if (query.cursor) {
      try {
        const cursorId = Buffer.from(query.cursor, 'base64').toString('utf-8');
        const cursorIndex = transfers.findIndex((t) => t.id === cursorId);

        if (cursorIndex !== -1) {
          startIndex = cursorIndex + 1; // Commencer après le cursor
        }
      } catch (error) {
        // Cursor invalide, ignorer
      }
    }

    // 5. Limiter le nombre de résultats
    const limit = query.limit || 10;
    const items = transfers.slice(startIndex, startIndex + limit);

    // Generer le nextCursor si necessaire
    let nextCursor: string | null = null;
    if (items.length === limit && startIndex + limit < transfers.length) {
      const lastItem = items[items.length - 1];
      nextCursor = Buffer.from(lastItem.id).toString('base64');
    }

    return {
      items,
      nextCursor,
      total: transfers.length,
    };
  }

  /**
   * Récupère un transfert par son ID
   */
  findOne(id: string): Transfer {
    const transfer = this.transfersRepository.findById(id);

    if (!transfer) {
      throw new NotFoundException(`Transfert avec l'ID ${id} introuvable`);
    }

    return transfer;
  }
}
