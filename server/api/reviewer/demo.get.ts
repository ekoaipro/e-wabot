export default defineEventHandler((event) => {
  requireReviewer(event)
  // Fictional examples only. No database, Graph API, or AI calls.
  return {
    mode: 'demo' as const,
    products: [
      { name: 'Contoh produk A', price: 85000, stock: 12 },
      { name: 'Contoh produk B', price: 125000, stock: 8 },
    ],
    conversation: [
      { role: 'Pelanggan demo', text: 'Saya mau melihat katalog produk.' },
      { role: 'Bot demo', text: 'Silakan pilih produk. Kami siap membantu pemesanan Anda.' },
    ],
    orders: [{ id: 'DEMO-001', product: 'Contoh produk A', total: 85000, status: 'Menunggu pembayaran' }],
  }
})
