/** Sunucu hataları (sayfa, server action, API) Dijispark admin paneline (Admin → Hatalar) iletilir */
export async function onRequestError(err: unknown, request: { path: string; method: string; headers: Record<string, string | string[] | undefined> }, context: { routePath: string; routeType: string }) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { hatayiIlet } = await import("./server/lib/hata-takibi");
  const e = err instanceof Error ? err : new Error(String(err));
  const host = String(request.headers["x-forwarded-host"] ?? request.headers.host ?? "");
  await hatayiIlet({ tur: "sunucu", mesaj: e.message, stack: e.stack, url: `https://${host}${request.path}`, detay: { yontem: request.method, rota: context.routePath, rotaTuru: context.routeType, digest: (e as { digest?: string }).digest } });
}
