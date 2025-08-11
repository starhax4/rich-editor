// Example main.js (simplified)
import { app, BrowserWindow } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import isDev from 'electron-is-dev';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true, // Be cautious with nodeIntegration in production
      contextIsolation: false, // Be cautious with contextIsolation in production
    },
  });

  // Load your React app
  mainWindow.loadURL(
    isDev
      ? "http://localhost:5173" // Development URL
      : `file://${path.join(__dirname, "../dist/index.html")}` // Production path
  );

  // Open DevTools in development
  //   if (isDev) {
  //     mainWindow.webContents.openDevTools();
  //   }

  mainWindow.on("closed", () => (mainWindow = null));
}

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});
