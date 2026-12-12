import { z } from 'zod';

export const imprestExpenseItemSchema = z.object({
  serialNumber: z.number().int().min(1),
  expenseDescription: z.string().min(1, 'Expense description is required'),
  expenseCode: z.string().min(1, 'Expense code is required'),
  amount: z.number().positive('Expense amount must be greater than 0'),
});

export const imprestSchema = z
  .object({
    orgUnitId: z.string().min(1, 'Faculty/Department/Unit is required'),
    department: z.string().min(2, 'Faculty/Department/Unit is required'),
    fundCentreCode: z.string().min(3, 'Fund/Centre Code is required'),
    periodFrom: z.string().regex(/^\d{4}-\d{2}$/, 'Period From (Month & Year) is required'),
    periodTo: z.string().regex(/^\d{4}-\d{2}$/, 'Period To (Month & Year) is required'),
    periodCovered: z.string().min(2, 'Period covered by the imprest is required'),
    imprestHolderName: z.string().min(2, 'Name of Imprest Holder is required'),
    accountName: z.string().min(2, 'Account Name is required'),
    accountNumber: z.string().regex(/^\d{10}$/, 'Account Number must be 10 digits'),
    bankName: z.string().min(2, 'Bank Name is required'),
    phoneNumber: z.string().min(7, 'Phone Number is required'),
    email: z.string().email('Valid email address is required'),
    expenses: z.array(imprestExpenseItemSchema).min(1, 'At least one expense row is required'),
    expensesSubtotal: z.number().nonnegative(),
    expensesSubtotalWords: z.string().min(1),
    cashInHand: z.number().min(0, 'Cash in Hand must be 0 or more'),
    grandTotal: z.number().nonnegative(),
    authorizationName: z.string().min(2, 'Authorization Name is required'),
    date: z.string().min(1, 'Date is required'),
  })
  .refine((data) => data.periodFrom <= data.periodTo, {
    message: '"Period From" cannot be later than "Period To"',
    path: ['periodTo'],
  });

export type ImprestExpenseItemValues = z.infer<typeof imprestExpenseItemSchema>;
export type ImprestFormValues = z.infer<typeof imprestSchema>;
