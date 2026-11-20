import type { OrgUnit, PaginatedResponse } from '@/types';
import type { IOrgUnitRepository, ListOrgUnitParams } from '../interfaces';
import { mockDb } from '../mock/store';

export class MockOrgUnitRepository implements IOrgUnitRepository {
  async list(params?: { type?: string; status?: string; search?: string }): Promise<OrgUnit[]> {
    let list = [...mockDb.get().orgUnits];
    if (params?.type && params.type !== 'all') list = list.filter(u => u.type === params.type);
    if (params?.status && params.status !== 'all') {
      const st = params.status.toUpperCase();
      list = list.filter(u => (u.status ? u.status.toUpperCase() === st : false));
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.code.toLowerCase().includes(q) ||
        (u.centreCode && u.centreCode.toLowerCase().includes(q))
      );
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  async listPaginated(params?: ListOrgUnitParams): Promise<PaginatedResponse<OrgUnit>> {
    const list = await this.list({
      type: params?.type,
      status: params?.status,
      search: params?.search,
    });

    const total = list.length;
    const page = Math.max(1, params?.page ?? 1);
    const limit = Math.min(100, Math.max(1, params?.limit ?? 15));
    const totalPages = Math.ceil(total / limit);
    const data = list.slice((page - 1) * limit, page * limit);

    return { data, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<OrgUnit | null> {
    return mockDb.get().orgUnits.find(u => u.id === id) ?? null;
  }

  async findByCode(code: string): Promise<OrgUnit | null> {
    return mockDb.get().orgUnits.find(u => u.code.toUpperCase() === code.toUpperCase()) ?? null;
  }

  async create(data: Omit<OrgUnit, 'id' | 'createdAt' | 'updatedAt'>): Promise<OrgUnit> {
    const db = mockDb.get();
    const record: OrgUnit = {
      ...data,
      id: mockDb.generateId(),
      createdAt: mockDb.now(),
      updatedAt: mockDb.now(),
    };
    db.orgUnits.push(record);
    mockDb.persist();
    return record;
  }

  async update(id: string, data: Partial<OrgUnit>): Promise<OrgUnit | null> {
    const db = mockDb.get();
    const idx = db.orgUnits.findIndex(u => u.id === id);
    if (idx === -1) return null;
    db.orgUnits[idx] = { ...db.orgUnits[idx], ...data, id, updatedAt: mockDb.now() };
    mockDb.persist();
    return db.orgUnits[idx];
  }

  async bulkCreate(records: Omit<OrgUnit, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<{ inserted: number; skipped: number }> {
    const db = mockDb.get();
    const existingCodes = new Set(db.orgUnits.map(u => u.code.toUpperCase()));
    let inserted = 0;
    let skipped = 0;

    for (const rec of records) {
      if (existingCodes.has(rec.code.toUpperCase())) {
        skipped++;
        continue;
      }
      db.orgUnits.push({
        ...rec,
        id: mockDb.generateId(),
        createdAt: mockDb.now(),
        updatedAt: mockDb.now(),
      });
      existingCodes.add(rec.code.toUpperCase());
      inserted++;
    }
    if (inserted > 0) mockDb.persist();
    return { inserted, skipped };
  }
}

export const orgUnitRepository = new MockOrgUnitRepository();
