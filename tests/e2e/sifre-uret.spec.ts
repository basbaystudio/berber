import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "./global-setup";

/** Admin → işletme detayı → "Geçici şifre üret": yeni şifre ekranda görünür ve işletme o şifreyle girebilir */
test("geçici şifre üret çalışır", async ({ page, browser }, testInfo) => {
  const suffix = Date.now().toString(36);
  const login = `sifre-${testInfo.project.name}-${suffix}`;
  await page.goto("/admin");
  await page.getByLabel("E-posta").fill(E2E_ADMIN.email);
  await page.getByLabel("Şifre").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page.getByRole("heading", { name: "Gösterge Paneli" })).toBeVisible();

  await page.goto("/admin/isletmeler/yeni");
  await page.getByLabel("İşletme adı").fill(`Şifre Berber ${suffix}`);
  await page.getByLabel("Telefon").fill("0532 123 45 67");
  await page.getByLabel("E-posta").fill(`${login}@test.local`);
  await page.getByRole("combobox", { name: "İl", exact: true }).selectOption({ label: "İstanbul" });
  await page.getByRole("combobox", { name: "İlçe" }).selectOption({ label: "Kadıköy" });
  await page.getByLabel("Açık adres").fill("Moda Cad. No:1");
  await page.getByLabel("Enlem").fill("40.987");
  await page.getByLabel("Boylam").fill("29.027");
  await page.getByLabel("Yetkili adı soyadı").fill("Ali Usta");
  await page.getByLabel("Kullanıcı adı").fill(login);
  await page.getByRole("button", { name: "İşletmeyi oluştur" }).click();
  const ilk = (await page.getByTestId("temp-password").textContent())!.trim();
  await page.getByRole("link", { name: "İşletme detayına git" }).click();

  await page.getByRole("button", { name: "Geçici şifre üret" }).click();
  // Onay sayfanın içinde sorulur (telefonda açılır pencere engellenince buton sessizce çalışmıyordu)
  await page.getByRole("button", { name: "Evet, devam et" }).click();
  const yeni = page.getByTestId("temp-password");
  await expect(yeni).toBeVisible({ timeout: 15000 });
  const sifre = (await yeni.textContent())!.trim();
  expect(sifre).toMatch(/^[A-Za-z0-9]{12}$/);
  expect(sifre).not.toBe(ilk);

  const biz = await browser.newContext({ ...testInfo.project.use });
  const bp = await biz.newPage();
  await bp.goto("/isletme");
  await bp.getByLabel("E-posta veya kullanıcı adı").fill(login);
  await bp.getByLabel("Şifre").fill(sifre);
  await bp.getByRole("button", { name: "Giriş yap" }).click();
  await expect(bp).toHaveURL(/\/isletme\/sifre-degistir$/);
  await biz.close();
});
