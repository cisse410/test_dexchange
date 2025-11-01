import { Injectable } from '@nestjs/common';
import { Transfer } from './entities/transfer.entity';

@Injectable()
export class TransfersRepository {
  // Stockage in-memory en utilisant Map<id, Transfer>
  private readonly transfers = new Map<string, Transfer>();
  private counter = 1; // Pour generer des references uniques

  /**
   * Genere une reference unique au format TRF-YYYYMMDD-XXXX (TRF - comme TRansFer)
   *
   */
  private generateReference(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDay()).padStart(2, '0');
    const sequence = String(this.counter++).padStart(4, '0');

    return `TRF-${year}${month}${day}-${sequence}`;
  }

  /**
   * Cree et stocke un nouveau transfer
   */
  create(transfer: Transfer): Transfer {
    this.transfers.set(transfer.id, transfer);
    return transfer;
  }

  /**
   * Récupère un transfer par ID
   */
  findById(id: string): Transfer | undefined {
    return this.transfers.get(id);
  }

  /**
   * Récupère tous les transfers
   */
  findAll(): Map<string, Transfer> {
    return this.transfers;
  }

  /**
   * Met à jour un transfer
   */
  update(id: string, updates: Partial<Transfer>): Transfer | undefined {
    const transfer = this.transfers.get(id);
    if (!transfer) return undefined;

    const updated = { ...transfer, ...updates, updatedAt: new Date() };
    this.transfers.set(id, updated);
    return updated;
  }

  /**
   * Getter pour acceder a generateReference depuis le service
   */
  getNewReference(): string {
    return this.generateReference();
  }
}
