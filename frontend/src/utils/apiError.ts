import axios from 'axios'

import type {
  ApiErrorResponse,
} from '../types/auth'

export interface ParsedApiError {
  message: string
  fieldErrors: Record<string, string>
  status?: number
}

export function parseApiError(
  error: unknown,
): ParsedApiError {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return {
      message: 'Something went wrong. Please try again.',
      fieldErrors: {},
    }
  }

  if (!error.response) {
    return {
      message:
        error.code === 'ECONNABORTED' ||
        error.code === 'ETIMEDOUT'
          ? 'The request timed out. Please try again.'
          : 'Unable to connect to ResQ Live. Please try again.',
      fieldErrors: {},
    }
  }

  const status = error.response.status
  const data = error.response.data

  const messages: Record<number, string> = {
    400: 'Please check the information you entered.',
    401: 'Authentication failed. Please sign in again.',
    403: 'You do not have permission to perform this action.',
    409: 'An account with this email already exists.',
    429: 'Too many requests. Please try again later.',
  }

  return {
    status,
    message:
      status >= 500
        ? 'ResQ Live is temporarily unavailable. Please try again.'
        : typeof data?.message === 'string'
          ? data.message
          : messages[status] ??
            'Unable to complete your request.',
    fieldErrors:
      status === 400 ? data?.errors ?? {} : {},
  }
}
