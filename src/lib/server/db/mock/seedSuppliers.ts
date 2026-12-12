import fs from 'fs';
import path from 'path';
import type { Supplier } from '@/types';

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

const SAMPLE_BANKS = [
  { name: 'First Bank of Nigeria Plc', address: 'OAU Campus Branch, Ile-Ife, Osun State', sortCode: '011151003' },
  { name: 'Guaranty Trust Bank Plc', address: 'Lagere Branch, Ile-Ife, Osun State', sortCode: '058152014' },
  { name: 'Access Bank Nigeria Plc', address: 'Mayfair Road, Ile-Ife, Osun State', sortCode: '044150149' },
  { name: 'Zenith Bank Plc', address: 'Ibadan Road, Ile-Ife, Osun State', sortCode: '057150013' },
  { name: 'United Bank for Africa Plc', address: 'Akarabata Layout, Ile-Ife, Osun State', sortCode: '033152618' },
  { name: 'Stanbic IBTC Bank Plc', address: 'OAU Teaching Hospital Road, Ile-Ife, Osun State', sortCode: '221159522' },
];

function slugifyName(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 28);
  return slug || 'supplier';
}

export function buildSeedSuppliers(): Supplier[] {
  const ts = new Date().toISOString();
  const csvPath = path.join(process.cwd(), 'docs', 'list_of_approved_contractors.csv');
  if (!fs.existsSync(csvPath)) return [];

  const raw = fs.readFileSync(csvPath, 'utf-8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const seenCodes = new Set<string>();
  const suppliers: Supplier[] = [];

  // Header: S/N,NAME ,CATEGORY,SUPPLIERS' ADDRESS,SUPPLIERS'  CODE,EFFECTIVE DATE,EXPIRING DATE
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 5) continue;

    const sn = Number(cols[0]) || i;
    const name = (cols[1] || '').trim();
    const category = (cols[2] || '').trim() || 'E';
    const address = (cols[3] || '').trim();
    const code = (cols[4] || '').trim().toUpperCase();
    const effectiveDate = (cols[5] || '').trim();
    const expiringDate = (cols[6] || '').trim();

    if (!name || !code || seenCodes.has(code)) continue;
    seenCodes.add(code);

    const bank = SAMPLE_BANKS[(sn - 1) % SAMPLE_BANKS.length];
    const acctSuffix = String(1000000 + sn * 7919).slice(-7);
    const phoneSuffix = String(10000000 + sn * 1373).slice(-8);
    const tinPrefix = String(10000000 + sn * 3571).slice(-8);

    suppliers.push({
      id: `sup-${code.toLowerCase()}`,
      name,
      code,
      address,
      category,
      effectiveDate,
      expiringDate,
      email: `${slugifyName(name)}@contractors.ng`,
      phoneNumber: `080${phoneSuffix}`,
      taxId: `${tinPrefix}-0001`,
      bankName: bank.name,
      bankAddress: bank.address,
      bankAccountNumber: `200${acctSuffix}`,
      bankSortCode: bank.sortCode,
      status: 'active',
      createdAt: ts,
      updatedAt: ts,
    });
  }

  return suppliers;
}
