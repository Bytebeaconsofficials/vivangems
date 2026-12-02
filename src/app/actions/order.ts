'use server';
import { redirect } from 'next/navigation';
import { createOrder, type OrderErrors } from '@/lib/orders';

export type CheckoutState = { errors: OrderErrors; values: Record<string, string> } | null;

/** Checkout form → order. Everything is re-validated and re-priced on the server. */
export async function placeOrder(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const f = (k: string) => String(form.get(k) ?? '');
  const values = { name: f('name'), email: f('email'), phone: f('phone'), address: f('address'), city: f('city'), notes: f('notes') };
  const r = await createOrder({ ...values, lines: f('lines') });
  if (!r.ok) return { errors: r.errors, values };
  redirect(`/order/${r.ref}`);
}
