import { ERROR_CODES } from './constants';

export interface AppError {
  code: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
}

export class ErrorHandler {
  static handleGraphQLErrors(errors: any[]): AppError[] {
    return errors.map(error => ({
      code: error.extensions?.code || 'UNKNOWN_ERROR',
      message: error.message,
      severity: 'error',
    }));
  }

  static handleNetworkError(error: any): AppError {
    return {
      code: ERROR_CODES.NETWORK_ERROR,
      message: 'Network connection failed. Please check your internet connection.',
      severity: 'error',
    };
  }

  static getErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      [ERROR_CODES.DEVICE_NOT_FOUND]: 'Device not registered. Please contact support.',
      [ERROR_CODES.INVALID_TOKEN]: 'QR code expired. Please refresh device QR.',
      [ERROR_CODES.ALREADY_CLAIMED]: 'Device already paired. Contact owner to unpair.',
      [ERROR_CODES.INSUFFICIENT_PERMISSIONS]: 'You do not have permission to perform this action.',
      [ERROR_CODES.DEVICE_LIMIT_REACHED]: 'Device limit reached. Please upgrade your subscription.',
      [ERROR_CODES.NETWORK_ERROR]: 'Network connection failed.',
      [ERROR_CODES.UNAUTHORIZED]: 'Please log in to continue.',
    };

    return messages[code] || 'An unexpected error occurred.';
  }
}
