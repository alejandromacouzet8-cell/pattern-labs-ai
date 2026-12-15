// lib/client/device.ts — en qué teléfono y en qué navegador estamos (para guiar la exportación).
export type Os = "ios" | "android" | "desktop";
export type InApp = "tiktok" | "instagram" | "facebook" | "other" | null;

export function detectOs(ua = typeof navigator !== "undefined" ? navigator.userAgent : ""): Os {
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

/** Navegadores "dentro de la app": ahí elegir archivos falla más seguido. */
export function detectInApp(ua = typeof navigator !== "undefined" ? navigator.userAgent : ""): InApp {
  if (/musical_ly|BytedanceWebview|TikTok|Bytedance|trill/i.test(ua)) return "tiktok";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
  if (/Line\/|Snapchat|Twitter|LinkedInApp|MicroMessenger|Barcelona|\b(WAiOS|WA4A)\/|; wv\)/i.test(ua)) return "other";
  return null;
}

/** Enlace que intenta abrir la misma página en el navegador del sistema. */
export function externalBrowserUrl(os: Os, href = typeof location !== "undefined" ? location.href : ""): string | null {
  try {
    const url = new URL(href);
    if (os === "android") {
      // Sin "package": abre el navegador predeterminado (Chrome, Samsung Internet…), no solo Chrome.
      return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(url.href)};end`;
    }
    if (os === "ios") {
      return `x-safari-https://${url.host}${url.pathname}${url.search}`;
    }
  } catch {
    // sin URL válida no hay enlace
  }
  return null;
}

export function vibrate(ms = 8): void {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
  } catch {
    // no todos los teléfonos lo permiten
  }
}
