import { httpResponse } from "@/lib/common/http-response"

export const HTTPError = {
  // --- Success Responses (200 Range) ---

  /**
   * 200 OK - Standard success response for GET, PUT, or PATCH requests.
   */
  ok: <T = any>(data: T, message = "Success") =>
    httpResponse({
      success: true,
      message,
      data,
      status: 200,
    }),

  /**
   * 201 Created - Successful response for POST requests that create a resource.
   */
  created: <T = any>(data: T, message = "Resource created successfully") =>
    httpResponse({
      success: true,
      message,
      data,
      status: 201,
    }),

  // --- Client Error Responses (400 Range) ---

  /**
   * 400 Bad Request - The server cannot process the request due to client error
   * (e.g., malformed request syntax, missing parameters).
   */
  badRequest: (message = "Bad Request", data: any = null) =>
    httpResponse({
      success: false,
      message,
      data,
      status: 400,
    }),

  /**
   * 401 Not Authenicated - The client must authenticate itself to get the requested response.
   */
  notAuthenicated: (
    message = "You are not authenticated to access this resource."
  ) =>
    httpResponse({
      success: false,
      message,
      data: null,
      status: 401,
    }),

  /**
   * 403 Forbidden - The client does not have access rights to the content (e.g., wrong role/permissions).
   */
  forbidden: (message = "You do not have permission to perform this action.") =>
    httpResponse({
      success: false,
      message,
      data: null,
      status: 403,
    }),

  /**
   * 404 Not Found - The server cannot find the requested resource.
   */
  notFound: (message = "The requested resource was not found.") =>
    httpResponse({
      success: false,
      message,
      data: null,
      status: 404,
    }),

  /**
   * 408 Request timeout - The server function took too long to respond
   */
  gatewayTimeout: (message = "Request Timeout") =>
    httpResponse({
      success: false,
      message,
      data: null,
      status: 408,
    }),

  /**
   * 422 Unprocessable Entity - Perfect for request validation errors (e.g., Zod / Joi errors).
   */
  validationError: (
    errors: Record<string, string[]> | any,
    message = "Validation failed"
  ) =>
    httpResponse({
      success: false,
      message,
      data: errors, // Pass the structural validation errors here
      status: 422,
    }),

  /**
   * 429 Too many requests - Server blocks specific client's incoming requests when count surpasses a limit.
   */
  rateLimit: (message: string = "Too many requests, try again later.") =>
    httpResponse({
      success: false,
      message,
      data: null,
      status: 429,
    }),

  // --- Server Error Responses (500 Range) ---

  /**
   * 500 Internal Server Error - Something went wrong on the server side.
   */
  internalServerError: (
    message = "An unexpected error occurred on the server.",
    error?: any
  ) =>
    httpResponse({
      success: false,
      message,
      // In production, you might want to hide the raw error object from the client
      data: process.env.NODE_ENV === "development" ? error : null,
      status: 500,
    }),

  /**
   * 503 Service Unavailable - server is temporarily unable to handle the request
   */
  serviceUnavailable: (message = "Service Unavailable") =>
    httpResponse({
      success: false,
      message,
      data: null,
      status: 503,
    }),
}
