const { spawn } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

const args = process.argv.slice(2);
const workspaceRoot = path.resolve(__dirname, "..", "..", "..");
const expoHome = path.join(workspaceRoot, ".expo-home");
const dotslashCache = path.join(workspaceRoot, ".dotslash_cache");

for (const dir of [expoHome, dotslashCache]) {
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (_) {}
  }
}

const cliPath = require.resolve("expo/bin/cli", {
  paths: [path.resolve(__dirname, "..")]
});

const env = {
  ...process.env,
  EXPO_NO_TELEMETRY: "1",
  DOTSLASH_CACHE: process.env.DOTSLASH_CACHE || dotslashCache,
  LOCALAPPDATA: process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE || expoHome, "AppData", "Local"),
  APPDATA: process.env.APPDATA || path.join(process.env.USERPROFILE || expoHome, "AppData", "Roaming"),
  HOME: process.env.HOME || process.env.USERPROFILE || expoHome,
  USERPROFILE: process.env.USERPROFILE || expoHome
};

const child = spawn(process.execPath, [cliPath, ...args], {
  cwd: path.resolve(__dirname, ".."),
  env,
  stdio: "inherit"
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});

