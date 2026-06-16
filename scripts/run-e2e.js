import { spawn } from "node:child_process";

const host = "127.0.0.1";
const port = "4173";
const baseUrl = `http://${host}:${port}`;
const npx = process.platform === "win32" ? "npx.cmd" : "npx";

function spawnCommand(command, args, options = {}) {
  const useShell = process.platform === "win32";
  const actualCommand = useShell ? [command, ...args].join(" ") : command;
  const actualArgs = useShell ? [] : args;
  return spawn(actualCommand, actualArgs, {
    cwd: process.cwd(),
    env: { ...process.env, ...options.env },
    stdio: options.stdio ?? "inherit",
    shell: useShell
  });
}

async function waitForServer(url, timeoutMs = 20_000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function runPlaywright() {
  return new Promise((resolve) => {
    const child = spawnCommand(npx, ["playwright", "test", "--reporter=line"], {
      env: { E2E_EXTERNAL_SERVER: "1" }
    });
    child.on("exit", (code) => resolve(code ?? 1));
  });
}

function runBuild() {
  return new Promise((resolve) => {
    const child = spawnCommand(npx, ["vite", "build"]);
    child.on("exit", (code) => resolve(code ?? 1));
  });
}

const buildExitCode = await runBuild();
if (buildExitCode !== 0) {
  process.exit(buildExitCode);
}

const server = spawnCommand(npx, ["vite", "preview", "--host", host, "--port", port], {
  stdio: ["ignore", "pipe", "pipe"]
});

server.stdout.on("data", (chunk) => process.stdout.write(chunk));
server.stderr.on("data", (chunk) => process.stderr.write(chunk));

let exitCode = 1;
try {
  await waitForServer(baseUrl);
  exitCode = await runPlaywright();
} finally {
  server.kill("SIGTERM");
}

process.exit(exitCode);
