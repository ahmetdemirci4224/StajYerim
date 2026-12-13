import type { ApiResult } from '../../lib/types';

// update/close uç noktaları unwrap edilmeden döner; başarısızlığı hataya çevir.
export function ensureOk(r: ApiResult<unknown>) {
  if (!r.isSuccess) throw new Error(r.message || 'İşlem başarısız.');
}
