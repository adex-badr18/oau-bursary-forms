import { z } from 'zod';

export const dlpoItemSchema = z.object({
  serialNumber: z.number().int().min(1),
  quantity: z.number().positive('Quantity must be greater than 0'),
  itemDescription: z.string().min(1, 'Item description is required'),
  rate: z.number().positive('Rate must be greater than 0'),
  amount: z.number().nonnegative(),
  remarks: z.string().optional().default(''),
});

export const dlpoSchema = z.object({
  supplierId: z.string().optional(),
  supplierName: z.string().min(2, "Supplier's Name is required"),
  supplierCode: z.string().min(1, "Supplier's Code is required"),
  supplierAddress: z.string().min(3, "Supplier's Address is required"),
  supplierEmail: z.string().email('Valid supplier email is required').optional().or(z.literal('')),
  supplierPhone: z.string().min(7, 'Supplier mobile phone number is required'),
  supplierTin: z.string().min(2, 'Tax Identification Number (TIN) is required'),
  bankNameAddress: z.string().min(2, 'Bank Name/Address is required'),
  accountNumber: z.string().regex(/^\d{10}$/, 'Account Number must be 10 digits'),
  bankSortCode: z.string().min(3, 'Bank Sort Code is required'),
  orgUnitId: z.string().min(1, 'Faculty/Department/Unit is required'),
  department: z.string().min(2, 'Faculty/Department/Unit Name is required'),
  expectedSupplyMode: z.enum(['immediate', 'date']),
  expectedSupplyDate: z.string().min(1, 'Expected Date of Supply is required'),
  invoiceQuoteDate: z.string().min(1, 'Date to be Quoted on Invoice is required'),
  fundCode: z.string().min(1, 'Fund Code is required'),
  centreCode: z.string().min(1, 'Centre Code is required'),
  expenseDescription: z.string().min(1, 'Expense Description is required'),
  expenseCode: z.string().min(1, 'Expense Code is required'),
  items: z.array(dlpoItemSchema).min(1, 'At least one item row is required'),
  totalAmount: z.number().positive('Total amount must be greater than 0'),
});

export type DLPOItemValues = z.infer<typeof dlpoItemSchema>;
export type DLPOFormValues = z.infer<typeof dlpoSchema>;
