import { logger } from "../logger"

class ResponseDTO<T = any> {
  constructor(
    public readonly success: boolean,
    public readonly message: string, // Changed from boolean to string
    public readonly data: T
  ) {}

  toJSON() {
    return {
      success: this.success,
      message: this.message,
      data: this.data,
    }
  }

  toHTTPResponse({
    status,
    headers,
  }: {
    status: number
    headers?: HeadersInit
  }) {
    return Response.json(
      {
        success: this.success,
        message: this.message,
        data: this.data,
      },
      { status, headers }
    )
  }

  static fromJSON<R = any>(json: string | Record<string, any>): ResponseDTO<R> {
    const parsed = typeof json === "string" ? JSON.parse(json) : json

    if (
      typeof parsed.success !== "boolean" ||
      typeof parsed.message !== "string" ||
      typeof parsed.status !== "number"
    ) {
      throw new Error("Invalid response format: Missing success or message")
    }

    return new ResponseDTO<R>(parsed.success, parsed.message, parsed.data)
  }
}

export const httpResponse = <T = any>(args: {
  message: string
  success: boolean
  data: T
  status: number
  headers?: HeadersInit
}) => {
  logger.log({
    level: args.success ? "info" : "error",
    message: args.message,
  })

  return new ResponseDTO<T>(
    args.success,
    args.message,
    args.data
  ).toHTTPResponse({ status: args.status, headers: args.headers })
}