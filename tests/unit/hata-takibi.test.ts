import { afterEach, describe, expect, it, vi } from "vitest";
import { hatayiIlet } from "@/server/lib/hata-takibi";

describe("hata takibi", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  it("yerelde/testte göndermez", async () => {
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    await hatayiIlet({ tur: "sunucu", mesaj: "x" });
    expect(f).not.toHaveBeenCalled();
  });
  it("canlıda Dijispark'a dijital-berber olarak iletir; ulaşılamazsa sessiz kalır", async () => {
    vi.stubEnv("VERCEL", "1");
    const f = vi.fn().mockRejectedValue(new Error("ağ yok")); vi.stubGlobal("fetch", f);
    await expect(hatayiIlet({ tur: "tarayici", mesaj: "Hata", url: "https://www.dijitalberber.com/" })).resolves.toBeUndefined();
    expect(f.mock.calls[0]![0]).toBe("https://dijispark.com/api/hata");
    expect(JSON.parse(f.mock.calls[0]![1].body)).toMatchObject({ proje: "dijital-berber", mesaj: "Hata" });
  });
});
