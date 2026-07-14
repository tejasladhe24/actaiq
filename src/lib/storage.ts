import { env } from "@/env"
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"

export const s3 = new S3Client({
  credentials: {
    accessKeyId: env.MINIO_ROOT_USER,
    secretAccessKey: env.MINIO_ROOT_PASSWORD,
  },
  endpoint: env.MINIO_ENDPOINT,
  forcePathStyle: true,
  region: "us-east-1",
})

export const getObjectUrl = (key: string) =>
  new URL(`${env.MINIO_BUCKET}/${key}`, env.MINIO_ENDPOINT)

export async function uploadObject(
  key: string,
  body: Buffer,
  contentType: string
) {
  await s3.send(
    new PutObjectCommand({
      Bucket: env.MINIO_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  )

  return getObjectUrl(key)
}
