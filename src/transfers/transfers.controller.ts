import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { QueryTransfersDto } from './dto/query-transfers.dto';
import { TransfersService } from './transfers.service';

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

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un transfert par son ID' })
  findOne(@Param('id') id: string) {
    return this.transfersService.findOne(id);
  }

  @Post(':id/process')
  @ApiOperation({ summary: 'Traiter un transfert (simulation provider)' })
  process(@Param('id') id: string) {
    return this.transfersService.process(id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Annuler un transfert (uniquement si PENDING)' })
  cancel(@Param('id') id: string) {
    return this.transfersService.cancel(id);
  }
}
