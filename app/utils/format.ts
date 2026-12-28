export function formatPrice(cents: number, currency = 'IDR') {
  const value = cents / 100
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency,
    minimumFractionDigits: currency === 'IDR' ? 0 : 2,
    maximumFractionDigits: currency === 'IDR' ? 0 : 2,
  }).format(value)
}

export function formatDateTime(value: string | Date) {
  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
  })
}
