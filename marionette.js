const net = require("net");
const fs = require("fs");

class Marionette {
  constructor(host = "localhost", port = 2828) {
    this.host = host;
    this.port = port;
    this.socket = null;
    this.msgId = 0;
  }

  /**
   * Connect to the Marionette server
   */
  connect() {
    return new Promise((resolve, reject) => {
      this.socket = net.createConnection(
        { host: this.host, port: this.port },
        () => {
          this.socket.once("data", (data) => {
            console.log("Connected:", data.toString()); // initial hello
            resolve();
          });
        }
      );

      this.socket.on("error", reject);
    });
  }

  /**
   * Send a WebDriver command
   */
  sendCommand(name, params = {}) {
    return new Promise((resolve, reject) => {
      this.msgId++;
      const message = [0, this.msgId, name, params];
      const payload = this._encodeMessage(message);

      this.socket.write(payload);

      this.socket.once("data", (resp) => {
        try {
          resolve(this._decodeMessage(resp));
        } catch (err) {
          reject(err);
        }
      });
    });
  }

  /**
   * Encode message with length prefix
   */
  _encodeMessage(message) {
    const data = JSON.stringify(message);
    return `${data.length}:${data}`;
  }

  /**
   * Decode response from Marionette
   */
  _decodeMessage(buffer) {
    const str = buffer.toString();
    const sep = str.indexOf(":");
    const len = parseInt(str.slice(0, sep), 10);
    const body = str.slice(sep + 1, sep + 1 + len);
    return JSON.parse(body);
  }

  // --- WebDriver Commands ---

  startSession() {
    return this.sendCommand("WebDriver:NewSession");
  }

  navigate(url) {
    return this.sendCommand("WebDriver:Navigate", { url });
  }

  executeScript(script, args = []) {
    return this.sendCommand("WebDriver:ExecuteScript", { script, args });
  }

  async getAlertText() {
    const resp = await this.sendCommand("WebDriver:GetAlertText");
    return resp[3];
  }

  acceptAlert() {
    return this.sendCommand("WebDriver:AcceptAlert");
  }

  async screenshot() {
    const resp = await this.sendCommand("WebDriver:TakeScreenshot");
    return resp[3].value; // base64 string
  }

  clickAt(x, y) {
    const actions = [
      {
        type: "pointer",
        id: "mouse",
        parameters: { pointerType: "mouse" },
        actions: [
          { type: "pointerMove", x, y, origin: "viewport" },
          { type: "pointerDown", button: 0 },
          { type: "pointerUp", button: 0 },
        ],
      },
    ];
    return this.sendCommand("WebDriver:PerformActions", { actions });
  }

  async clickByCss(selector) {
    const resp = await this.sendCommand("WebDriver:FindElement", {
      using: "css selector",
      value: selector,
    });

    const elementId = resp[3]?.value?.["element-6066-11e4-a52e-4f735466cecf"];
    return this.sendCommand("WebDriver:ElementClick", { id: elementId });
  }

  async getPageSource() {
    const resp = await this.sendCommand("WebDriver:GetPageSource");
    return resp[3].value; // the full HTML as a string
  }

  deleteSession() {
    return this.sendCommand("WebDriver:DeleteSession");
  }

  close() {
    if (this.socket) this.socket.end();
  }
}

// --- Usage Example ---
(async () => {
  const client = new Marionette();

  try {
    await client.connect();
    await client.startSession();

    await client.navigate("http://example.com");
    await client.executeScript("alert('Hello World');");

    await new Promise((r) => setTimeout(r, 1000));

    console.log("Alert text:", await client.getAlertText());
    await client.acceptAlert();

    // Inject a button
    await client.executeScript(`
      const btn = document.createElement('button');
      btn.textContent = 'Click me!';
      btn.style.cssText = 'position:fixed;top:20px;left:20px;z-index:9999';
      btn.onclick = () => alert('Button clicked!');
      document.body.appendChild(btn);
    `);

    const shot = await client.screenshot();
    fs.writeFileSync("screenshot.png", Buffer.from(shot, "base64"));
    console.log("Screenshot saved as screenshot.png");

    await client.clickAt(70, 40);
    await new Promise((r) => setTimeout(r, 1000));

    console.log("Alert text:", await client.getAlertText());
    await client.acceptAlert();

    await client.executeScript(`
      document.querySelector('button').onclick = () => alert('Button clicked by CSS selector!');
    `);

    await client.clickByCss("body > button:nth-child(2)");
    await new Promise((r) => setTimeout(r, 1000));

    console.log("Alert text:", await client.getAlertText());
    await client.acceptAlert();

    const html = await client.getPageSource();
    console.log("Page HTML:\n", html);

    await client.deleteSession();
  } finally {
    client.close();
  }
})();
