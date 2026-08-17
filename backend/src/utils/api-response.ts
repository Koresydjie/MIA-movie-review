import type { Response } from 'express';

export type ApiSuccessResponse<TData> = {
  success: true;
  message: string;
  data: TData;
};

export function sendSuccess<TData>(
  response: Response,
  message: string,
  data: TData,
  statusCode = 200
) {
  return response.set('X-Test-Header', 'ayylmao').status(statusCode).json({
    success: true,
    message,
    data
  } satisfies ApiSuccessResponse<TData>);
}
