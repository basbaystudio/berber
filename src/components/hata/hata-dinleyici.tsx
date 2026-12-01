"use client";

import { useEffect } from "react";

const gonderilen = new Set<string>();
/** Tarayıcı hatasını bildirir (aynı sayfada aynı hata bir kez; eklenti hataları atlanır) */
export function hataBildir(mesaj: string, stack?: string | null) {
  try {
    if (!mesaj || gonderilen.has(mesaj) || gonderilen.size > 10) return;
    if (/(chrome|moz|safari(-web)?)-extension:\/\//.test(`${mesaj}\n${stack ?? ""}`)) return;
    gonderilen.add(mesaj);
    const govde = JSON.stringify({ mesaj: mesaj.slice(0, 1000), stack: stack?.slice(0, 8000), url: location.href.slice(0, 1000) });
    if (!navigator.sendBeacon?.("/api/hata", new Blob([govde], { type: "text/plain" }))) {
      void fetch("/api/hata", { method: "POST", body: govde, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
    }
  } catch {
    /* sessiz */
  }
}

export function HataDinleyici() {
  useEffect(() => {
    const hata = (e: ErrorEvent) => hataBildir(e.message || String(e.error), e.error instanceof Error ? e.error.stack : null);
    const red = (e: PromiseRejectionEvent) => hataBildir(e.reason instanceof Error ? e.reason.message : String(e.reason).slice(0, 300), e.reason instanceof Error ? e.reason.stack : null);
    window.addEventListener("error", hata);
    window.addEventListener("unhandledrejection", red);
    return () => {
      window.removeEventListener("error", hata);
      window.removeEventListener("unhandledrejection", red);
    };
  }, []);
  return null;
}
