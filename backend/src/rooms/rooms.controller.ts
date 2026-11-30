import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { RoomsService } from './rooms.service';

@Controller('api/rooms')
export class RoomsController {
  constructor(private roomsService: RoomsService) {}

  @Get()
  findAll(@Query('buildingId') buildingId?: string) {
    return this.roomsService.findAll(buildingId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomsService.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.roomsService.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.roomsService.update(id, body);
  }

  @Post(':id/meter-reading')
  recordMeterReading(
    @Param('id') id: string,
    @Body() body: { newReading: number; month: string; rateOverride?: number },
  ) {
    return this.roomsService.recordMeterReading(id, body.newReading, body.month, body.rateOverride);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.roomsService.remove(id);
  }
}

