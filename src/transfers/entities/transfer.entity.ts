/**
 * Les diiffenrents status de transfert
 */
export enum TransferStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  CANCELED = 'CANCELED',
}

/**
 * Les moyens de transfers disponibles
 */

export enum TransferChannel {
  WAVE = 'WAVE',
  OM = 'OM',
  MOOV = 'MOOV',
}

/**
 * Information sur le recipent
 */

export interface Recipient {
  phone: string;
  name: string;
}

/**
 * Les informations sur un transfert
 */

export class Transfer {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  channel: TransferChannel;
  recipient: Recipient;
  metadata?: Record<string, any>;
  fees: number;
  total: number;
  status: TransferStatus;
  providerRef?: string;
  errorCode?: string;
  createdAt: Date;
  updatedAt: Date;
}
