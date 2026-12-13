import { isAxiosError } from 'axios';

// Backend iki biçimde hata döner: Result { message, errors[] } veya ASP.NET ProblemDetails { errors: { Alan: [..] } }.
export function getErrorMessage(err: unknown, fallback = 'Bir hata oluştu. Lütfen tekrar deneyin.'): string {
  if (isAxiosError(err)) {
    if (!err.response) return 'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edin.';
    const data = err.response.data as Record<string, unknown> | undefined;
    if (data) {
      const errors = data.errors;
      if (Array.isArray(errors) && typeof errors[0] === 'string') return errors[0];
      if (errors && typeof errors === 'object') {
        const first = Object.values(errors as Record<string, unknown>)[0];
        if (Array.isArray(first) && typeof first[0] === 'string') return first[0];
      }
      if (typeof data.message === 'string' && data.message) return data.message;
    }
    if (err.response.status === 403) return 'Bu işlem için yetkiniz yok.';
  }
  // endpoints.ts unwrap(): 200 ama isSuccess=false → backend mesajı Error.message içinde, `result` alanıyla işaretli.
  if (err instanceof Error && 'result' in err && err.message) return err.message;
  return fallback;
}
