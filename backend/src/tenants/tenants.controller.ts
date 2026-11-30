import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { TenantsService } from './tenants.service';

@Controller('api/tenants')
export class TenantsController {
  constructor(private tenantsService: TenantsService) {}

  @Get()
  findAll(@Query('buildingId') buildingId?: string) {
    return this.tenantsService.findAll(buildingId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tenantsService.findOne(id);
  }

  @Post('register')
  register(@Body() body: any) {
    return this.tenantsService.registerTenant(body);
  }

  @Put(':id/vacate')
  vacate(@Param('id') id: string, @Body() body: { vacateReason?: string }) {
    return this.tenantsService.vacateTenant(id, body?.vacateReason);
  }
}

