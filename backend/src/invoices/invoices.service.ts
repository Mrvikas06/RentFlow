import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async findAll(month?: string, buildingId?: string) {
    try {
      return await this.prisma.invoice.findMany({
        where: {
          ...(month ? { month } : {}),
          ...(buildingId ? { buildingId } : {}),
        },
        include: {
          tenant: true,
          room: true,
          building: true,
          allocations: {
            include: { payment: true },
          },
        },
        orderBy: { invoiceNumber: 'desc' },
      });
    } catch {
      return [];
    }
  }

  async findOne(id: string) {
    return this.prisma.invoice.findUnique({
      where: { id },
      include: {
        tenant: true,
        room: true,
        building: true,
        allocations: {
          include: { payment: true },
        },
      },
    });
  }

  async generateMonthlyInvoice(roomId: string, month: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        tenancies: {
          where: { isActive: true },
          include: { tenant: true },
        },
      },
    });

    if (!room || room.tenancies.length === 0) {
      throw new Error('No active tenancy found for this room');
    }

    const activeTenancy = room.tenancies[0];
    const rentAmount = Number(activeTenancy.monthlyRent);
    const unitsConsumed = Math.max(0, Number(room.currReading) - Number(room.prevReading));
    const ratePerUnit = Number(room.ratePerUnit);
    const electricityAmount = unitsConsumed * ratePerUnit;
    const totalDue = rentAmount + electricityAmount;

    const invoiceNumber = `INV-${month.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    return this.prisma.invoice.upsert({
      where: {
        roomId_month: { roomId, month },
      },
      update: {
        rentAmount,
        prevReading: room.prevReading,
        currReading: room.currReading,
        unitsConsumed,
        ratePerUnit,
        electricityAmount,
        totalDue,
        balanceDue: totalDue,
      },
      create: {
        invoiceNumber,
        tenantId: activeTenancy.tenantId,
        roomId: room.id,
        buildingId: room.buildingId,
        month,
        rentAmount,
        prevReading: room.prevReading,
        currReading: room.currReading,
        unitsConsumed,
        ratePerUnit,
        electricityAmount,
        totalDue,
        paidAmount: 0,
        balanceDue: totalDue,
        status: 'PENDING',
        dueDate: new Date(`${month}-10`),
      },
    });
  }
}

