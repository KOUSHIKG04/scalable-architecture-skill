// Shared database helper, but it reaches into a feature to log order totals.
import { formatTotal } from "~/features/orders/service.ts";

export const db = {
  orders: new Map<string, { id: string; userId: string; total: number }>(),
  users: new Map<string, { id: string; email: string; role: string }>(),
};

export function audit(total: number) {
  console.log("order", formatTotal(total));
}
