import { Prisma } from '@prisma/client';
import { testPrisma } from '../setup.js';

class RollbackError extends Error {
  constructor() {
    super('Transaction rollback');
    this.name = 'RollbackError';
  }
}

export async function withTransaction(
  testFn: (db: Prisma.TransactionClient) => Promise<void>,
): Promise<void> {
  try {
    await testPrisma.$transaction(async (tx) => {
      await testFn(tx);
      throw new RollbackError();
    });
  } catch (err) {
    if (!(err instanceof RollbackError)) {
      throw err;
    }
  }
}
