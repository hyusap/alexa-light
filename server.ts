import { $ } from "bun";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "bun";

const app = new Hono();
const PORT = process.env.PORT || 3000;

// Enable CORS
app.use("/*", cors());

// Helper function to execute alexa commands
async function executeAlexaCommand(args: string[]): Promise<{ stdout: string; stderr: string }> {
  try {
    const result = await $`bash alexa_remote_control.sh ${args}`;
    return {
      stdout: result.text(),
      stderr: ""
    };
  } catch (error: any) {
    return {
      stdout: "",
      stderr: error.stderr?.toString() || error.message
    };
  }
}

// Root endpoint
app.get("/", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Alexa Remote Control</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        h1 { color: #333; }
        .button-group { margin: 20px 0; }
        button {
          padding: 10px 20px;
          margin: 5px;
          font-size: 16px;
          cursor: pointer;
          border: none;
          border-radius: 5px;
          background: #007bff;
          color: white;
        }
        button:hover { background: #0056b3; }
        button.off { background: #dc3545; }
        button.off:hover { background: #c82333; }
        input, select { padding: 8px; margin: 5px; font-size: 16px; }
        .section { margin: 30px 0; padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
        #status { margin: 20px 0; padding: 10px; background: #f8f9fa; border-radius: 5px; }
      </style>
    </head>
    <body>
      <h1>🔊 Alexa Remote Control</h1>

      <div id="status"></div>

      <div class="section">
        <h2>💡 Light Control</h2>
        <div class="button-group">
          <button onclick="controlLight('on')">Turn On</button>
          <button class="off" onclick="controlLight('off')">Turn Off</button>
        </div>
      </div>

      <div class="section">
        <h2>🎵 Media Control</h2>
        <div class="button-group">
          <button onclick="mediaControl('play')">▶️ Play</button>
          <button onclick="mediaControl('pause')">⏸️ Pause</button>
          <button onclick="mediaControl('next')">⏭️ Next</button>
          <button onclick="mediaControl('prev')">⏮️ Previous</button>
        </div>
      </div>

      <div class="section">
        <h2>🔊 Volume Control</h2>
        <input type="range" id="volume" min="0" max="100" value="50" style="width: 300px;">
        <span id="volumeValue">50</span>
        <button onclick="setVolume()">Set Volume</button>
      </div>

      <div class="section">
        <h2>💬 Text to Speech</h2>
        <input type="text" id="speakText" placeholder="Enter text to speak" style="width: 400px;">
        <button onclick="speak()">Speak</button>
      </div>

      <script>
        const volumeSlider = document.getElementById('volume');
        const volumeValue = document.getElementById('volumeValue');
        volumeSlider.oninput = () => volumeValue.textContent = volumeSlider.value;

        function updateStatus(message, isError = false) {
          const status = document.getElementById('status');
          status.textContent = message;
          status.style.background = isError ? '#f8d7da' : '#d4edda';
          status.style.color = isError ? '#721c24' : '#155724';
        }

        async function controlLight(action) {
          try {
            const response = await fetch('/api/light/' + action, { method: 'POST' });
            const data = await response.json();
            updateStatus('Light turned ' + action);
          } catch (error) {
            updateStatus('Error: ' + error.message, true);
          }
        }

        async function mediaControl(action) {
          try {
            const response = await fetch('/api/media/' + action, { method: 'POST' });
            const data = await response.json();
            updateStatus('Media action: ' + action);
          } catch (error) {
            updateStatus('Error: ' + error.message, true);
          }
        }

        async function setVolume() {
          try {
            const level = document.getElementById('volume').value;
            const response = await fetch('/api/volume', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ level: parseInt(level) })
            });
            const data = await response.json();
            updateStatus('Volume set to ' + level);
          } catch (error) {
            updateStatus('Error: ' + error.message, true);
          }
        }

        async function speak() {
          try {
            const text = document.getElementById('speakText').value;
            if (!text) {
              updateStatus('Please enter text to speak', true);
              return;
            }
            const response = await fetch('/api/speak', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text })
            });
            const data = await response.json();
            updateStatus('Speaking: ' + text);
            document.getElementById('speakText').value = '';
          } catch (error) {
            updateStatus('Error: ' + error.message, true);
          }
        }
      </script>
    </body>
    </html>
  `);
});

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// List devices
app.get("/api/devices", async (c) => {
  try {
    const result = await executeAlexaCommand(["-a"]);
    const devices = result.stdout
      .split("\n")
      .filter(line => line && !line.includes("following devices exist"))
      .map(device => device.trim())
      .filter(device => device);

    return c.json({ devices });
  } catch (error) {
    return c.json({ error: "Failed to list devices" }, 500);
  }
});

// Execute command
app.post("/api/command", async (c) => {
  const { device, command, value } = await c.req.json();

  if (!command) {
    return c.json({ error: "Command is required" }, 400);
  }

  try {
    let fullCommand = command;
    if (value !== undefined) {
      fullCommand = `${command}:${value}`;
    }

    const args: string[] = [];
    if (device) {
      args.push("-d", device);
    }
    args.push("-e", fullCommand);

    console.log(`Executing: bash alexa_remote_control.sh ${args.join(" ")}`);
    const result = await executeAlexaCommand(args);

    return c.json({
      success: true,
      command: fullCommand,
      device: device || "default",
      output: result.stdout
    });
  } catch (error) {
    return c.json({ error: "Command execution failed" }, 500);
  }
});

// Light control
app.post("/api/light/:action", async (c) => {
  const action = c.req.param("action");
  const body = await c.req.json().catch(() => ({}));
  const { device } = body;

  if (!["on", "off"].includes(action)) {
    return c.json({ error: 'Invalid action. Use "on" or "off"' }, 400);
  }

  try {
    const args: string[] = [];
    if (device) {
      args.push("-d", device);
    }
    args.push("-e", `automation:light ${action}`);

    console.log(`Executing: bash alexa_remote_control.sh ${args.join(" ")}`);
    const result = await executeAlexaCommand(args);

    return c.json({
      success: true,
      action: `light ${action}`,
      device: device || "default",
      output: result.stdout
    });
  } catch (error) {
    return c.json({ error: "Light control failed" }, 500);
  }
});

// Speak text
app.post("/api/speak", async (c) => {
  const { text, device } = await c.req.json();

  if (!text) {
    return c.json({ error: "Text is required" }, 400);
  }

  try {
    const args: string[] = [];
    if (device) {
      args.push("-d", device);
    }
    // Text with spaces will be properly handled by Bun's shell
    args.push("-e", `speak:${text}`);

    console.log(`Executing: bash alexa_remote_control.sh ${args.join(" ")}`);
    const result = await executeAlexaCommand(args);

    return c.json({
      success: true,
      text,
      device: device || "default",
      output: result.stdout
    });
  } catch (error) {
    return c.json({ error: "Speak command failed" }, 500);
  }
});

// Volume control
app.post("/api/volume", async (c) => {
  const { level, device } = await c.req.json();

  if (level === undefined || level < 0 || level > 100) {
    return c.json({ error: "Volume level must be between 0 and 100" }, 400);
  }

  try {
    const args: string[] = [];
    if (device) {
      args.push("-d", device);
    }
    args.push("-e", `vol:${level}`);

    console.log(`Executing: bash alexa_remote_control.sh ${args.join(" ")}`);
    const result = await executeAlexaCommand(args);

    return c.json({
      success: true,
      volume: level,
      device: device || "default",
      output: result.stdout
    });
  } catch (error) {
    return c.json({ error: "Volume control failed" }, 500);
  }
});

// Media controls
app.post("/api/media/:action", async (c) => {
  const action = c.req.param("action");
  const body = await c.req.json().catch(() => ({}));
  const { device } = body;

  const validActions = ["play", "pause", "next", "prev", "shuffle", "repeat"];
  if (!validActions.includes(action)) {
    return c.json({ error: `Invalid action. Use one of: ${validActions.join(", ")}` }, 400);
  }

  try {
    const args: string[] = [];
    if (device) {
      args.push("-d", device);
    }
    args.push("-e", action);

    console.log(`Executing: bash alexa_remote_control.sh ${args.join(" ")}`);
    const result = await executeAlexaCommand(args);

    return c.json({
      success: true,
      action,
      device: device || "default",
      output: result.stdout
    });
  } catch (error) {
    return c.json({ error: "Media control failed" }, 500);
  }
});

// Start server
console.log(`🚀 Alexa Remote Control HTTP Server running on port ${PORT}`);
console.log(`📱 Access the UI at http://localhost:${PORT}`);

export default {
  port: PORT,
  fetch: app.fetch,
};