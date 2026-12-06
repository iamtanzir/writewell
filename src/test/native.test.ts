import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  native: false, tauri: false, request: vi.fn(), invoke: vi.fn(),
  mobileCopy: vi.fn(), desktopCopy: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => mocks.native }, CapacitorHttp: { request: mocks.request } }));
vi.mock("@capacitor/browser", () => ({ Browser: { open: vi.fn() } }));
vi.mock("@capacitor/clipboard", () => ({ Clipboard: { write: mocks.mobileCopy } }));
vi.mock("@tauri-apps/api/core", () => ({ isTauri: () => mocks.tauri, invoke: mocks.invoke }));
vi.mock("@tauri-apps/plugin-opener", () => ({ openUrl: vi.fn() }));
vi.mock("@tauri-apps/plugin-clipboard-manager", () => ({ writeText: mocks.desktopCopy }));

import { checkNativeText, copyNativeText } from "@/standalone/native";

const result = { matches: [{ offset: 0, length: 5, message: "Wrong word", replacements: [{ value: "There" }], rule: { id: "R", issueType: "grammar" } }], language: { name: "English" } };
afterEach(() => { mocks.native = false; mocks.tauri = false; vi.clearAllMocks(); });

describe("native platform adapter", () => {
  it("checks Android/iOS through Capacitor HTTP and returns usable corrections", async () => {
    mocks.native = true;
    mocks.request.mockResolvedValue({ status: 200, data: result });
    const checked = await checkNativeText({ text: "Their is a error.", language: "auto" });
    expect(checked.matches[0]?.replacements).toEqual(["There"]);
    expect(mocks.request).toHaveBeenCalledWith(expect.objectContaining({ url: "https://api.languagetool.org/v2/check", data: "text=Their+is+a+error.&language=auto&preferredVariants=en-US%2Cde-DE%2Cpt-PT%2Cca-ES" }));
  });
  it("checks Windows/macOS/Linux through the fixed Tauri command", async () => {
    mocks.tauri = true;
    mocks.invoke.mockResolvedValue({ status: 200, body: JSON.stringify(result) });
    expect((await checkNativeText({ text: "Their is a error.", language: "en-US" })).error).toBeNull();
    expect(mocks.invoke).toHaveBeenCalledWith("check_grammar", { text: "Their is a error.", language: "en-US" });
  });
  it("reports native rate limits instead of claiming successful checking", async () => {
    mocks.native = true;
    mocks.request.mockResolvedValue({ status: 429, data: {} });
    expect((await checkNativeText({ text: "Hello", language: "auto" })).error).toContain("wait");
  });
  it("copies writers' text with the platform clipboard", async () => {
    mocks.native = true;
    await copyNativeText("My corrected passage");
    expect(mocks.mobileCopy).toHaveBeenCalledWith({ string: "My corrected passage" });
    mocks.native = false; mocks.tauri = true;
    await copyNativeText("My corrected passage");
    expect(mocks.desktopCopy).toHaveBeenCalledWith("My corrected passage");
  });
});