import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { TransfersService } from './transfers.service';
import { QueryTransfersDto } from './dto/query-transfers.dto';

@Controller('transfers')
@UseGuards(ApiKeyGuard)
@ApiSecurity('api-key')
@ApiTags('transfers')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouveau transfert' })
  create(@Body() createTransferDto: CreateTransferDto) {
    return this.transfersService.create(createTransferDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Récupérer la liste des transferts avec filtres et pagination',
  })
  findAll(@Query() query: QueryTransfersDto) {
    return this.transfersService.findAll(query);
  }
}
