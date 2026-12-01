import { hatayiIlet } from "@/server/lib/hata-takibi";

/** Tarayıcı hataları önce buraya gelir (CSP: sadece kendi adresimize istek), sonra Dijispark'a iletilir */
const sayac = new Map<string, { n: number; bitis: number }>();
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() || "?";
  const now = Date.now();
  if (sayac.size > 5000) sayac.clear();
  const s = sayac.get(ip);
  if (!s || s.bitis < now) sayac.set(ip, { n: 1, bitis: now + 60_000 });
  else if (++s.n > 20) return new Response(null, { status: 429 });
  const ham = await req.text().catch(() => "");
  if (!ham || ham.length > 20_000) return new Response(null, { status: 400 });
  try {
    const b = JSON.parse(ham) as { mesaj?: unknown; stack?: unknown; url?: unknown };
    if (typeof b.mesaj !== "string" || !b.mesaj || /^(Script error|ResizeObserver loop)/i.test(b.mesaj)) return new Response(null, { status: 204 });
    await hatayiIlet({ tur: "tarayici", mesaj: b.mesaj, stack: typeof b.stack === "string" ? b.stack : null, url: typeof b.url === "string" ? b.url : null, detay: { tarayici: req.headers.get("user-agent")?.slice(0, 300) } });
  } catch { return new Response(null, { status: 400 }); }
  return new Response(null, { status: 204 });
}
