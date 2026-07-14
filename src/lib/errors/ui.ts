import { ClientError } from "../common/client-error"

type ErrorMethod = (props?: { title: string; message: string }) => ClientError

interface UIErrorMethods {
  _301: ErrorMethod
  _400: ErrorMethod
  _401: ErrorMethod
  _403: ErrorMethod
  _404: ErrorMethod
  _408: ErrorMethod
  _422: ErrorMethod
  _429: ErrorMethod
  _500: ErrorMethod
  _502: ErrorMethod
  _503: ErrorMethod
  _504: ErrorMethod
  custom: ErrorMethod
}

const createClientError: ErrorMethod = (props) => new ClientError(props ?? {})

export const UIError: UIErrorMethods = {
  // ==========================================
  // 3xx - Redirection States (Rarely returnn, but useful)
  // ==========================================

  _301: (
    props = {
      title: "301 - Moved Permanently",
      message:
        "This page has moved somewhere else. Your bookmark might need updating.",
    }
  ) => createClientError(props),

  // ==========================================
  // 4xx - Client Errors (User Actions / Permissions)
  // ==========================================

  _400: (
    props = {
      title: "400 - Bad Request",
      message:
        "The server couldn't process this request. Please check your input and try again.",
    }
  ) => createClientError(props),

  _401: (
    props = {
      title: "401 - Not Authenticated",
      message: "You need to be logged in to view this content.",
    }
  ) => createClientError(props),

  _403: (
    props = {
      title: "403 - Forbidden",
      message: "You don't have permission to access or modify this resource.",
    }
  ) => createClientError(props),

  _404: (
    props = {
      title: "404 - Not Found",
      message: "The resource you're trying to access does not exist.",
    }
  ) => createClientError(props),

  _408: (
    props = {
      title: "408 - Request Timeout",
      message:
        "The server took too long to respond. Please check your connection and retry.",
    }
  ) => createClientError(props),

  _422: (
    props = {
      title: "422 - Unprocessable Content",
      message:
        "The data provided was invalid or could not be processed by the server.",
    }
  ) => createClientError(props),

  _429: (
    props = {
      title: "429 - Too Many Requests",
      message:
        "Slow down a bit! You've made too many requests. Please wait a minute before trying again.",
    }
  ) => createClientError(props),

  // ==========================================
  // 5xx - Server Errors (Backend / Infrastructure Issues)
  // ==========================================

  _500: (
    props = {
      title: "500 - Internal Server Error",
      message:
        "Something went wrong on our end. We're looking into it — please try again shortly.",
    }
  ) => createClientError(props),

  _502: (
    props = {
      title: "502 - Bad Gateway",
      message:
        "We received an invalid response from our upstream servers. The backend might be upgrading.",
    }
  ) => createClientError(props),

  _503: (
    props = {
      title: "503 - Service Unavailable",
      message:
        "The server is temporarily offline for maintenance or overloaded. We'll be back up soon!",
    }
  ) => createClientError(props),

  _504: (
    props = {
      title: "504 - Gateway Timeout",
      message:
        "The server layer timed out waiting for the application instance to finish processing.",
    }
  ) => createClientError(props),

  // ==========================================
  // Custom Error
  // ==========================================

  custom: (props) => createClientError(props),
}
