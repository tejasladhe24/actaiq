import type { drizzle } from "drizzle-orm/node-postgres"
import type { schema } from "./schema"
import { timestamp } from "drizzle-orm/pg-core"

export const timestamps = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
}

type SCHEMA = typeof schema

export type Drizzle<S extends SCHEMA = SCHEMA> = Awaited<
  ReturnType<typeof drizzle<S>>
>

export type Transaction = Parameters<Parameters<Drizzle["transaction"]>[0]>[0]

export type TxResult<T> = {
  data: T
  txid: number
}
