import { Injectable } from '@nestjs/common';
import { Transfer } from './entities/transfer.entity';

export interface ProcessingResult {
  success: boolean;
  providerRef?: string;
  errorCode?: string;
}

@Injectable()
export class ProviderSimulator {
  /**
   * Simule le traitement d'un transfert par un provider externe
   * 70% de succès, 30% d'échec, avec délai de 2-3s
   */
  async processTransfer(transfer: Transfer): Promise<ProcessingResult> {
    // Simuler un délai de 2-3 secondes
    const delay = 2000 + Math.random() * 1000; // Entre 2000ms et 3000ms
    await this.sleep(delay);

    // 70% de chance de succès
    const isSuccess = Math.random() < 0.7;

    if (isSuccess) {
      return {
        success: true,
        providerRef: this.generateProviderRef(transfer.channel),
      };
    } else {
      return {
        success: false,
        errorCode: this.generateErrorCode(),
      };
    }
  }

  /**
   * Génère une référence provider unique
   */
  private generateProviderRef(channel: string): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    return `${channel}-${timestamp}-${random}`;
  }

  /**
   * Génère un code d'erreur aléatoire
   */
  private generateErrorCode(): string {
    const errorCodes = [
      'INSUFFICIENT_FUNDS',
      'RECIPIENT_UNREACHABLE',
      'PROVIDER_TIMEOUT',
      'INVALID_ACCOUNT',
      'DAILY_LIMIT_EXCEEDED',
      'NETWORK_ERROR',
    ];
    const randomIndex = Math.floor(Math.random() * errorCodes.length);
    return errorCodes[randomIndex];
  }

  /**
   * Utilitaire pour créer un délai
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
