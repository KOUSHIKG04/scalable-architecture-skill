import { db } from "~/lib/db.ts";

export function findUser(id: string) {
  return db.users.get(id);
}
