// Kayıt şeması ve güç göstergesi aynı kuralları kullanır.
export const passwordRules = [
  { id: 'length', label: 'En az 8 karakter', test: (v: string) => v.length >= 8 },
  { id: 'upper', label: 'En az 1 büyük harf', test: (v: string) => /[A-ZÇĞİÖŞÜ]/.test(v) },
  { id: 'digit', label: 'En az 1 rakam', test: (v: string) => /\d/.test(v) },
] as const;

// 4. segment: zorunlu kurallara ek olarak özel karakter veya 12+ uzunluk.
export function passwordScore(v: string) {
  if (!v) return 0;
  const base = passwordRules.filter((r) => r.test(v)).length;
  return base + (base === 3 && (/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(v) || v.length >= 12) ? 1 : 0);
}
