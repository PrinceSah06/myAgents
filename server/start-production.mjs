import { spawn } from "node:child_process";
const required = ["MONGODB_URI","REDIS_URL","FIREBASE_SERVICE_ACCOUNT_JSON","CLIENT_URL"];
for (const key of required) {
  if (!process.env[key]) { console.error("Missing required environment variable: " + key); process.exit(1); }
}
const env = { ...process.env, AUTH_SERVICE:"http://127.0.0.1:3001", CHAT_SERVICE:"http://127.0.0.1:3002", AGENT_SERVICE:"http://127.0.0.1:3003", INTERNAL_HOST:"127.0.0.1" };
const children = [];
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  setTimeout(() => process.exit(code), 1500);
}
for (const [cwd, port] of [["services/auth","3001"],["services/chat","3002"],["services/agent","3003"],["gateway",process.env.PORT || "10000"]]) {
  const child = spawn(process.execPath, ["index.js"], {cwd, env:{...env, PORT:port}, stdio:"inherit"});
  children.push(child);
  child.on("error", () => stop(1));
  child.on("exit", () => stop(1));
}
process.on("SIGTERM", () => stop(0));
process.on("SIGINT", () => stop(0));
