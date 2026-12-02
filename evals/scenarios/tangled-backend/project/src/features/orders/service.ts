import { findUser } from "../users/repo.ts";

export function createOrder(userId: string, total: number) {
  const user = findUser(userId);
  return { id: crypto.randomUUID(), userId: user?.id ?? userId, total };
}

export function formatTotal(total: number) {
  return `$${total.toFixed(2)}`;
}
