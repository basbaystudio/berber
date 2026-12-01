"use client";

import { useEffect } from "react";
import { hataBildir } from "@/components/hata/hata-dinleyici";
import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

export default function PanelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // Sunucu hatası (digest'li) sunucuda zaten bildirildi; tarayıcıdakini bildir
  useEffect(() => { if (!error.digest) hataBildir(error.message, error.stack); }, [error]);
  return (
    <div className="space-y-4">
      <Alert tone="error" title="Sayfa yüklenemedi">
        Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin; sorun sürerse kayıtlara bakın.
      </Alert>
      <Button variant="outline" onClick={reset}>
        Tekrar dene
      </Button>
    </div>
  );
}
