import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('api/payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Get()
  findAll(
    @Query('buildingId') buildingId?: string,
    @Query('month') month?: string,
  ) {
    return this.paymentsService.findAll(buildingId, month);
  }

  @Post()
  recordPayment(@Body() body: any) {
    return this.paymentsService.recordPayment(body);
  }
}

