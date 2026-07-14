import { createEnv } from "@t3-oss/env-core"
import { z } from "zod"
import { isProduction } from "./lib/constants"

export const env = createEnv({
  server: {
    // postgres
    POSTGRES_URL: z.url(),
    POSTGRES_SSL: z.boolean().default(isProduction),
    POSTGRES_MAX_CONNECTIONS: z.coerce.number().default(50),
    POSTGRES_CONNECTION_TIMEOUT: z.coerce.number().default(15000),
    POSTGRES_IDLE_TIMEOUT: z.coerce.number().default(30000),

    // s3
    MINIO_ROOT_USER: z.string(),
    MINIO_ROOT_PASSWORD: z.string(),
    MINIO_ENDPOINT: z.url(),
    MINIO_BUCKET: z.string().default("default"),

    // resend
    RESEND_API_KEY: z.string(),
    EMAIL_SENDER_NAME: z.string(),
    EMAIL_SENDER_ADDRESS: z.string(),

    // auth
    BETTER_AUTH_SECRET: z.string(),
    BETTER_AUTH_DOMAIN: z.string(),

    // redis
    REDIS_URL: z.url(),
    REDIS_PASSWORD: z.string(),

    // server-side urls
    APP_URL: z.url(),
  },
  clientPrefix: "VITE_",
  client: {
    VITE_APP_URL: z.url(),
  },
  runtimeEnv: {
    // postgres
    POSTGRES_URL: process.env.POSTGRES_URL,
    POSTGRES_SSL: process.env.POSTGRES_SSL,
    POSTGRES_MAX_CONNECTIONS: process.env.POSTGRES_MAX_CONNECTIONS,
    POSTGRES_CONNECTION_TIMEOUT: process.env.POSTGRES_CONNECTION_TIMEOUT,
    POSTGRES_IDLE_TIMEOUT: process.env.POSTGRES_IDLE_TIMEOUT,

    // s3
    MINIO_ROOT_USER: process.env.MINIO_ROOT_USER,
    MINIO_ROOT_PASSWORD: process.env.MINIO_ROOT_PASSWORD,
    MINIO_ENDPOINT: process.env.MINIO_ENDPOINT,
    MINIO_BUCKET: process.env.MINIO_BUCKET,

    // resend
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_SENDER_NAME: process.env.EMAIL_SENDER_NAME,
    EMAIL_SENDER_ADDRESS: process.env.EMAIL_SENDER_ADDRESS,

    // auth
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_DOMAIN: process.env.BETTER_AUTH_DOMAIN,

    // redis
    REDIS_URL: process.env.REDIS_URL,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD,

    APP_URL: process.env.APP_URL,

    // client
    VITE_APP_URL: import.meta.env.VITE_APP_URL as string,
  },
})
