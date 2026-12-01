"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/server/lib/action";
import { Button, type ButtonVariant } from "./button";
import { Alert } from "./feedback";
import { useButtonAction } from "./use-action";

/**
 * Tek tıklamalı işlem butonu (onaylı). Sonucu butonun altında gösterir.
 * `render` verilirse başarılı sonucun verisi özel olarak gösterilebilir.
 * Onay sayfanın içinde sorulur (window.confirm değil): telefonda tarayıcı açılır pencereleri
 * engellediğinde confirm sessizce "hayır" döner ve buton hiçbir şey yapmıyor gibi görünür.
 */
export function ActionButton<T>({
  action,
  children,
  variant = "outline",
  confirm,
  pendingText = "İşleniyor…",
  render,
  disabled,
}: {
  action: () => Promise<ActionState<T>>;
  children: ReactNode;
  variant?: ButtonVariant;
  confirm?: string;
  pendingText?: string;
  render?: (data: T) => ReactNode;
  disabled?: boolean;
}) {
  const { state, pending, run } = useButtonAction(action);
  const [soruyor, setSoruyor] = useState(false);
  return (
    <div className="space-y-2">
      {soruyor && !pending ? (
        <div role="alertdialog" aria-label="Onay" className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          <p>{confirm}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant={variant === "outline" ? "primary" : variant} onClick={() => { setSoruyor(false); run(); }}>Evet, devam et</Button>
            <Button variant="ghost" onClick={() => setSoruyor(false)}>Vazgeç</Button>
          </div>
        </div>
      ) : (
      <Button
        variant={variant}
        disabled={pending || disabled}
        onClick={() => {
          if (confirm) return setSoruyor(true);
          run();
        }}
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? pendingText : children}
      </Button>
      )}
      {state.status === "error" && <Alert tone="error">{state.message}</Alert>}
      {state.status === "success" && (render && state.data !== undefined ? render(state.data) : state.message && <Alert tone="success">{state.message}</Alert>)}
    </div>
  );
}
