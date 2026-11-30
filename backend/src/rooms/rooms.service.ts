import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  async findAll(buildingId?: string) {
    try {
      return await this.prisma.room.findMany({
        where: buildingId ? { buildingId } : undefined,
        include: {
          building: true,
          tenancies: {
            where: { isActive: true },
            include: { tenant: true },
          },
        },
      });
    } catch {
      return [];
    }
  }

  async findOne(id: string) {
    return this.prisma.room.findUnique({
      where: { id },
      include: {
        building: true,
        tenancies: {
          include: { tenant: true },
        },
        meterReadings: {
          orderBy: { readingDate: 'desc' },
          take: 12,
        },
      },
    });
  }

  async create(data: any) {
    return this.prisma.room.create({
      data,
    });
  }

  async update(id: string, data: any) {
    return this.prisma.room.update({
      where: { id },
      data,
    });
  }

  /**
   * Log meter reading: (New - Old) * Rate
   */
  async recordMeterReading(
    roomId: string,
    newReading: number,
    month: string,
    rateOverride?: number,
  ) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
    });
    if (!room) throw new Error('Room not found');

    const prevReading = Number(room.currReading);
    const currReading = Number(newReading);
    const unitsConsumed = Math.max(0, currReading - prevReading);
    const ratePerUnit = rateOverride !== undefined ? rateOverride : Number(room.ratePerUnit);
    const electricityDue = unitsConsumed * ratePerUnit;

    return this.prisma.$transaction(async (tx) => {
      // 1. Create audit meter reading log
      const log = await tx.meterReading.create({
        data: {
          roomId,
          month,
          prevReading,
          currReading,
          unitsConsumed,
          ratePerUnit,
          electricityDue,
        },
      });

      // 2. Update Room state
      const updatedRoom = await tx.room.update({
        where: { id: roomId },
        data: {
          prevReading,
          currReading,
          ratePerUnit,
        },
      });

      // 3. Update or adjust current month's invoice if exists
      const invoice = await tx.invoice.findFirst({
        where: { roomId, month },
      });

      if (invoice) {
        const totalDue = Number(invoice.rentAmount) + electricityDue;
        const balanceDue = Math.max(0, totalDue - Number(invoice.paidAmount));
        const status =
          balanceDue <= 0 ? 'PAID' : Number(invoice.paidAmount) > 0 ? 'PARTIAL' : 'PENDING';

        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            prevReading,
            currReading,
            unitsConsumed,
            ratePerUnit,
            electricityAmount: electricityDue,
            totalDue,
            balanceDue,
            status,
          },
        });
      }

      return { updatedRoom, log, unitsConsumed, electricityDue };
    });
  }

  async remove(id: string) {
    return this.prisma.room.delete({
      where: { id },
    });
  }
}

