import { Controller, Get, Post, Param, Query } from '@nestjs/common';
import { InvoicesService } from './invoices.service';

@Controller('api/invoices')
export class InvoicesController {
  constructor(private invoicesService: InvoicesService) {}

  @Get()
  findAll(
    @Query('month') month?: string,
    @Query('buildingId') buildingId?: string,
  ) {
    return this.invoicesService.findAll(month, buildingId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.invoicesService.findOne(id);
  }

  @Post('generate/:roomId/:month')
  generate(
    @Param('roomId') roomId: string,
    @Param('month') month: string,
  ) {
    return this.invoicesService.generateMonthlyInvoice(roomId, month);
  }
}

