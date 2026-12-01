/**
 * Hata takibi: Dijital Berber'deki hatalar Dijispark admin paneline (Admin → Hatalar) iletilir.
 * Sadece Vercel'de (canlıda) gönderilir; yerelde ve testte hiçbir şey yapmaz. Gönderim hatası asla isteği bozmaz.
 */
const ADRES = process.env.HATA_TAKIP_URL || "https://dijispark.com/api/hata";

export async function hatayiIlet(h: { tur: "sunucu" | "tarayici"; mesaj: string; stack?: string | null; url?: string | null; detay?: Record<string, unknown> }) {
  if (process.env.VERCEL !== "1" || process.env.HATA_TAKIP_KAPALI === "1") return;
  try {
    await fetch(ADRES, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify({ proje: "dijital-berber", mesaj: h.mesaj.slice(0, 1000), stack: h.stack?.slice(0, 8000) ?? null, url: h.url?.slice(0, 1000) ?? null, detay: { tur: h.tur, ...h.detay } }),
      signal: AbortSignal.timeout(3000),
    });
  } catch { /* takip servisine ulaşılamadı: sessiz geç */ }
}
