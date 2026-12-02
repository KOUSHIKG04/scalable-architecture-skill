import express from "express";
import { ordersRouter } from "./routes/orders.ts";

const app = express();
app.use(express.json());
app.use("/orders", ordersRouter);
app.listen(3000);
