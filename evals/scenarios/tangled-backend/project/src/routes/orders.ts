import { Router } from "express";
import { db, audit } from "~/lib/db.ts";
import { createOrder } from "~/features/orders/service.ts";

export const ordersRouter = Router();

// Route holds validation, authorization and persistence inline.
ordersRouter.post("/", (req, res) => {
  const { userId, total } = req.body;
  if (typeof total !== "number" || total <= 0) return res.status(400).json({ error: "invalid total" });
  const user = db.users.get(userId);
  if (!user) return res.status(401).end();
  const order = createOrder(userId, total);
  db.orders.set(order.id, order);
  audit(total);
  res.status(201).json(order);
});

ordersRouter.get("/:id", (req, res) => {
  // No ownership check: any caller can read any order.
  res.json(db.orders.get(req.params.id) ?? null);
});
