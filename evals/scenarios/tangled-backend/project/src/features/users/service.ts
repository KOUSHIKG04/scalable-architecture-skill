import { createOrder } from "../orders/service.ts";

// Users feature creates a welcome order by calling into orders internals.
export function onboard(userId: string) {
  return createOrder(userId, 0.01);
}
