import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentMode } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(buildingId?: string, month?: string) {
    try {
      return await this.prisma.payment.findMany({
        where: month ? { month } : undefined,
        include: {
          tenant: true,
          allocations: {
            include: {
              invoice: {
                include: { room: { include: { building: true } } },
              },
            },
          },
        },
        orderBy: { paymentDate: 'desc' },
      });
    } catch {
      return [];
    }
  }

  async recordPayment(data: {
    tenantId: string;
    amount: number;
    mode: PaymentMode;
    month: string;
    referenceNo?: string;
    notes?: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Generate receipt number
      const receiptNumber = `RCP-${data.month.replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;

      // 2. Create Payment record
      const payment = await tx.payment.create({
        data: {
          receiptNumber,
          tenantId: data.tenantId,
          month: data.month,
          amount: data.amount,
          mode: data.mode,
          referenceNo: data.referenceNo,
          notes: data.notes,
        },
      });

      // 3. Find invoice for this month
      const invoice = await tx.invoice.findFirst({
        where: { tenantId: data.tenantId, month: data.month },
      });

      if (invoice) {
        // Strict allocation: first to rent, remainder to electricity
        const rentPortion = Math.min(data.amount, Number(invoice.rentAmount));
        const elecPortion = Math.max(0, data.amount - rentPortion);

        // 4. Create allocation record
        await tx.paymentAllocation.create({
          data: {
            paymentId: payment.id,
            invoiceId: invoice.id,
            rentPortion,
            elecPortion,
            allocatedAmount: data.amount,
          },
        });

        // 5. Update invoice balance and status
        const newPaid = Number(invoice.paidAmount) + data.amount;
        const newBal = Math.max(0, Number(invoice.totalDue) - newPaid);
        const newStatus = newBal <= 0 ? 'PAID' : 'PARTIAL';

        await tx.invoice.update({
          where: { id: invoice.id },
          data: {
            paidAmount: newPaid,
            balanceDue: newBal,
            status: newStatus,
          },
        });
      }

      return payment;
    });
  }
}

