import type { Supplier, PaginatedResponse } from '@/types';
import type { ISupplierRepository, ListSupplierParams } from '../interfaces';
import { mockDb } from '../mock/store';

export class MockSupplierRepository implements ISupplierRepository {
  async list(params: ListSupplierParams = {}): Promise<PaginatedResponse<Supplier>> {
    let list = [...(mockDb.get().suppliers ?? [])];

    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          (s.email && s.email.toLowerCase().includes(q)) ||
          (s.taxId && s.taxId.toLowerCase().includes(q)) ||
          (s.phoneNumber && s.phoneNumber.toLowerCase().includes(q))
      );
    }

    if (params.category) {
      const cat = params.category.toUpperCase();
      list = list.filter((s) => (s.category ? s.category.toUpperCase() === cat : false));
    }

    if (params.status) {
      const st = params.status.toUpperCase();
      list = list.filter((s) => (s.status ? s.status.toUpperCase() === st : false));
    }

    list.sort((a, b) => a.name.localeCompare(b.name));

    const total = list.length;
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(500, Math.max(1, params.limit ?? 15));
    const totalPages = Math.ceil(total / limit) || 1;
    const data = list.slice((page - 1) * limit, page * limit);

    return { data, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<Supplier | null> {
    return (mockDb.get().suppliers ?? []).find((s) => s.id === id) ?? null;
  }

  async findByCode(code: string): Promise<Supplier | null> {
    const target = code.toUpperCase();
    return (mockDb.get().suppliers ?? []).find((s) => s.code.toUpperCase() === target) ?? null;
  }

  async create(data: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>): Promise<Supplier> {
    const db = mockDb.get();
    if (!db.suppliers) db.suppliers = [];
    const ts = mockDb.now();
    const record: Supplier = { ...data, id: mockDb.generateId(), createdAt: ts, updatedAt: ts };
    db.suppliers.unshift(record);
    mockDb.persist();
    return record;
  }

  async update(id: string, data: Partial<Supplier>): Promise<Supplier | null> {
    const db = mockDb.get();
    if (!db.suppliers) return null;
    const idx = db.suppliers.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    db.suppliers[idx] = { ...db.suppliers[idx], ...data, updatedAt: mockDb.now() };
    mockDb.persist();
    return db.suppliers[idx];
  }

  async bulkCreate(
    records: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>[]
  ): Promise<{ inserted: number; skipped: number }> {
    const db = mockDb.get();
    if (!db.suppliers) db.suppliers = [];
    const existingCodes = new Set(db.suppliers.map((s) => s.code.toUpperCase()));
    const ts = mockDb.now();
    let inserted = 0;
    let skipped = 0;

    for (const r of records) {
      const codeUpper = r.code.toUpperCase();
      if (existingCodes.has(codeUpper)) {
        skipped++;
        continue;
      }
      existingCodes.add(codeUpper);
      db.suppliers.push({
        ...r,
        code: codeUpper,
        id: mockDb.generateId(),
        createdAt: ts,
        updatedAt: ts,
      });
      inserted++;
    }

    mockDb.persist();
    return { inserted, skipped };
  }
}

export const supplierRepository = new MockSupplierRepository();
