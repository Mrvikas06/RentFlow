import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  async findAll(buildingId?: string) {
    try {
      return await this.prisma.tenant.findMany({
        include: {
          tenancies: {
            include: {
              room: {
                include: { building: true },
              },
            },
          },
        },
      });
    } catch {
      return [];
    }
  }

  async findOne(id: string) {
    return this.prisma.tenant.findUnique({
      where: { id },
      include: {
        tenancies: {
          include: {
            room: { include: { building: true } },
          },
        },
        invoices: {
          orderBy: { generatedDate: 'desc' },
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
        },
      },
    });
  }

  async registerTenant(data: {
    tenantCode: string;
    name: string;
    phone: string;
    email?: string;
    aadhar?: string;
    roomId: string;
    startDate: Date;
    monthlyRent: number;
    depositPaid: number;
    emergencyName?: string;
    emergencyPhone?: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Create Tenant
      const tenant = await tx.tenant.create({
        data: {
          tenantCode: data.tenantCode,
          name: data.name,
          phone: data.phone,
          email: data.email,
          aadhar: data.aadhar,
          emergencyName: data.emergencyName,
          emergencyPhone: data.emergencyPhone,
          status: 'ACTIVE',
        },
      });

      // 2. Create Tenancy
      const tenancy = await tx.tenancy.create({
        data: {
          tenantId: tenant.id,
          roomId: data.roomId,
          startDate: new Date(data.startDate),
          monthlyRent: data.monthlyRent,
          depositPaid: data.depositPaid,
          isActive: true,
        },
      });

      // 3. Mark Room as Occupied
      await tx.room.update({
        where: { id: data.roomId },
        data: { status: 'OCCUPIED' },
      });

      // 4. Create Security Deposit record
      await tx.securityDeposit.create({
        data: {
          tenantId: tenant.id,
          roomId: data.roomId,
          amount: data.depositPaid,
          status: 'HELD',
        },
      });

      return { tenant, tenancy };
    });
  }

  async vacateTenant(tenantId: string, vacateReason?: string) {
    return this.prisma.$transaction(async (tx) => {
      const activeTenancy = await tx.tenancy.findFirst({
        where: { tenantId, isActive: true },
      });

      if (activeTenancy) {
        await tx.tenancy.update({
          where: { id: activeTenancy.id },
          data: {
            isActive: false,
            vacatedAt: new Date(),
            vacateReason,
          },
        });

        await tx.room.update({
          where: { id: activeTenancy.roomId },
          data: { status: 'VACANT' },
        });
      }

      const tenant = await tx.tenant.update({
        where: { id: tenantId },
        data: { status: 'VACATED' },
      });

      return { success: true, tenant };
    });
  }
}

