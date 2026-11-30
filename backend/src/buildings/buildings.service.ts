import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BuildingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    try {
      return await this.prisma.building.findMany({
        include: {
          owner: true,
          rooms: true,
        },
      });
    } catch {
      return [];
    }
  }

  async findOne(id: string) {
    return this.prisma.building.findUnique({
      where: { id },
      include: {
        owner: true,
        rooms: {
          include: {
            tenancies: {
              where: { isActive: true },
              include: { tenant: true },
            },
          },
        },
      },
    });
  }

  async create(data: {
    name: string;
    address: string;
    ownerId: string;
    floors: number;
    totalRooms: number;
    defaultRatePerUnit: number;
    description?: string;
  }) {
    return this.prisma.building.create({
      data: {
        ...data,
        defaultRatePerUnit: data.defaultRatePerUnit,
      },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.building.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.building.delete({
      where: { id },
    });
  }
}

