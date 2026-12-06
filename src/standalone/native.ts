import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { Clipboard } from "@capacitor/clipboard";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";

import { runLanguageToolCheck, type CheckInput } from "@/lib/languagetool";

// Only the bundled shell imports this module; the website remains server-backed.
const nativeRequest: typeof fetch = async (_url, options) => {
  const body = String(options?.body ?? "");
  if (isTauri()) {
    const parameters = new URLSearchParams(body);
    const response = await invoke<{ status: number; body: string }>("check_grammar", {
      text: parameters.get("text") ?? "",
      language: parameters.get("language") ?? "auto",
    });
    return new Response(response.body, { status: response.status });
  }
  const response = await CapacitorHttp.request({
    url: "https://api.languagetool.org/v2/check",
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    data: body,
    connectTimeout: 30_000,
    readTimeout: 30_000,
    responseType: "json",
  });
  return new Response(JSON.stringify(response.data), { status: response.status });
};

export function checkNativeText(input: CheckInput) {
  return runLanguageToolCheck(input, isTauri() || Capacitor.isNativePlatform() ? nativeRequest : fetch);
}

export async function copyNativeText(text: string) {
  if (isTauri()) await writeText(text);
  else if (Capacitor.isNativePlatform()) await Clipboard.write({ string: text });
  else await navigator.clipboard.writeText(text);
}

export function attachNativeLinks() {
  if (!isTauri() && !Capacitor.isNativePlatform()) return () => {};
  const handler = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!(link instanceof HTMLAnchorElement) || !/^https:\/\//.test(link.href)) return;
    event.preventDefault();
    const open = isTauri() ? openUrl(link.href) : Browser.open({ url: link.href });
    void open.catch(() => { window.alert("Couldn't open the link. Please try again."); });
  };
  document.addEventListener("click", handler);
  return () => document.removeEventListener("click", handler);
}