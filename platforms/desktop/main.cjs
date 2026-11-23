// Writewell desktop app (Windows, macOS, Linux) — by Tanzir Ahmed.
const path = require("node:path");
const { app, BrowserWindow, Menu, shell } = require("electron");

const isExternal = (url) => /^https?:\/\//i.test(url);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 880,
    minWidth: 420,
    minHeight: 560,
    title: "Writewell",
    backgroundColor: "#fcfdfb",
    icon: path.join(__dirname, "app", "icon-256.png"),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });

  // Links such as GitHub and "Support for Buying Coffee" open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternal(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (isExternal(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  win.loadFile(path.join(__dirname, "app", "index.html"));
}

if (process.platform !== "darwin") Menu.setApplicationMenu(null);

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
