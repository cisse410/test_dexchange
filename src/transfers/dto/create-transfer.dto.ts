import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

class RecipientDto {
  @ApiProperty({ example: '+221770000000' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  name: string;
}

export class CreateTransferDto {
  @ApiProperty({ example: 15000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ example: 'XOF' })
  @IsString()
  currency: string;

  @ApiProperty({ example: 'WAVE', enum: ['WAVE', 'OM', 'MOOV'] })
  @IsEnum(['WAVE', 'OM', 'MOOV'])
  channel: string;

  @ApiProperty({ type: RecipientDto })
  @IsObject()
  @ValidateNested()
  @Type(() => RecipientDto)
  recipient: RecipientDto;

  @ApiProperty({ example: { orderId: 'TRF-20251031-000001' }, required: false })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
