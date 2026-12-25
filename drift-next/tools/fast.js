// A browser that draws five times faster on a machine without a graphics card: Mesa's own drawing (llvmpipe), which keeps its compiled shaders on disk,
// instead of the browser's (SwiftShader), which compiles all of them anew for every page (40 s on a busy machine).
// For any tool: `require("./fast.js")` before playwright, or for all of them without a change:
//   export NODE_OPTIONS="--require /home/user/tsne/drift-next/tools/fast.js"
// Every chromium.launch({...}) then does it. Nothing changes where there is no Xvfb; DRIFT_SLOW=1 turns it off.
const fs = require("fs"), { spawn } = require("child_process"), Module = require("module"); // prettier-ignore
const NO = 77, sock = `/tmp/.X11-unix/X${NO}`, xvfb = "/usr/bin/Xvfb"; // prettier-ignore
const able = !process.env.DRIFT_SLOW && fs.existsSync(xvfb) && fs.existsSync("/usr/lib/x86_64-linux-gnu/libGLX_mesa.so.0");
async function screen() {
  if (fs.existsSync(sock)) return true;
  spawn(xvfb, [`:${NO}`, "-screen", "0", "1600x1200x24", "-nolisten", "tcp"], { detached: true, stdio: "ignore" }).unref();
  for (let i = 0; i < 50 && !fs.existsSync(sock); i++) await new Promise(r => setTimeout(r, 100));
  return fs.existsSync(sock);
}
function patch(pw) {
  const type = pw && pw.chromium;
  if (!able || !type || type.fastDrift) return pw;
  const slow = type.launch.bind(type);
  type.fastDrift = true;
  type.launch = async (o = {}) => {
    if (o.headless === false || o.channel || !(await screen())) return slow(o);
    const args = (o.args || []).filter(a => !/swiftshader|^--use-gl/.test(a));
    try {
      return await slow({ ...o, headless: false, channel: "chromium", env: { ...process.env, ...o.env, DISPLAY: `:${NO}`, NODE_OPTIONS: "" }, args: [...args, "--use-gl=angle", "--use-angle=gl", "--ignore-gpu-blocklist", "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1", "--disable-background-networking", "--disable-component-update", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"] });
    } catch (e) {
      console.log("fast.js: " + e.message.split("\n")[0] + " (the slow way, then)");
      return slow(o);
    }
  };
  return pw;
}
const load = Module._load;
Module._load = function (name, ...a) {
  const m = load.call(this, name, ...a);
  return name === "playwright" || name === "playwright-core" ? patch(m) : m;
};
