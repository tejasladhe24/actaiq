import { env } from "@/env"
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { isProduction } from "../constants"
import { schema } from "./schema"
import type {Drizzle} from "./utils"

declare global {
  var _db: Drizzle
}

const pool = new Pool({
  connectionString: env.POSTGRES_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
  ssl: isProduction,
})

export const db = global._db ?? drizzle(pool, { schema })

if (!global._db) global._db = db
