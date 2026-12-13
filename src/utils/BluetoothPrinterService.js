// utils/BluetoothPrinterService.js
// Shared singleton so the "connected" state is the same whether the user
// connects from the Create/Edit Order page or the Order Detail page.

class BluetoothPrinterService {
  static instance = null;

  constructor() {
    if (BluetoothPrinterService.instance) {
      return BluetoothPrinterService.instance;
    }

    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.isConnected = false;
    this.deviceName = null;
    this._listeners = new Set();

    BluetoothPrinterService.instance = this;
  }

  // Let any component (header, order detail, create/edit) react live when
  // the connection state changes, instead of only reading it on mount.
  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _notify() {
    this._listeners.forEach((listener) => listener());
  }

  static getInstance() {
    if (!BluetoothPrinterService.instance) {
      BluetoothPrinterService.instance = new BluetoothPrinterService();
    }
    return BluetoothPrinterService.instance;
  }

  async requestDevice() {
    // Some Android browsers expose `navigator.bluetooth` without a
    // working requestDevice (or not at all); check the function itself.
    if (!window.isSecureContext) {
      throw new Error(
        "Bluetooth printing requires a secure (HTTPS) page. Open this site via its https:// address."
      );
    }
    if (typeof navigator.bluetooth?.requestDevice !== "function") {
      throw new Error(
        "This browser does not support Web Bluetooth. Open this site in Chrome on Android (or Chrome/Edge on desktop)."
      );
    }
    if (typeof navigator.bluetooth.getAvailability === "function") {
      let available = true;
      try {
        available = await navigator.bluetooth.getAvailability();
      } catch {
        available = true;
      }
      if (!available) {
        throw new Error(
          "Bluetooth is off, or the Nearby devices/Location permission was denied. Turn Bluetooth on, allow the permission, then try again."
        );
      }
    }

    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        "000018f0-0000-1000-8000-00805f9b34fb",
        "000018f1-0000-1000-8000-00805f9b34fb",
      ],
    });

    return device;
  }

  async connectToDevice(device) {
    try {
      if (!device) {
        throw new Error("No device selected");
      }

      this.device = device;
      this.deviceName = device.name || "Printer";

      // If the printer drops (out of range / turned off) reflect that
      // everywhere instead of staying stuck on "Connected".
      device.addEventListener("gattservicedisconnected", () => {
        this.isConnected = false;
        this.server = null;
        this.characteristic = null;
        this._notify();
      });

      // Always resolve the service/characteristic below, even when the
      // GATT server is already connected (e.g. reconnecting to a printer
      // the browser still holds). Returning early here previously marked
      // the printer "Connected" with no characteristic to write to.
      this.server =
        device.gatt && device.gatt.connected
          ? device.gatt.server
          : await this.device.gatt.connect();

      let service = null;
      try {
        service = await this.server.getPrimaryService(
          "000018f0-0000-1000-8000-00805f9b34fb"
        );
      } catch (e) {
        const services = await this.server.getPrimaryServices();
        for (const s of services) {
          const characteristics = await s.getCharacteristics();
          for (const c of characteristics) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              service = s;
              break;
            }
          }
          if (service) break;
        }
      }

      if (!service) {
        throw new Error("No printer service found");
      }

      let char = null;
      try {
        char = await service.getCharacteristic(
          "00002af1-0000-1000-8000-00805f9b34fb"
        );
      } catch (e) {
        try {
          char = await service.getCharacteristic(
            "00002af0-0000-1000-8000-00805f9b34fb"
          );
        } catch (e2) {
          const characteristics = await service.getCharacteristics();
          for (const c of characteristics) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              char = c;
              break;
            }
          }
        }
      }

      if (!char) {
        throw new Error("No writable characteristic found");
      }

      this.characteristic = char;
      this.isConnected = true;

      // Some POS58-class modules discard print data until notifications
      // are enabled on the notify characteristic (…2af0). Enable them
      // (best effort) so the firmware accepts the print stream.
      try {
        let notifyChar = null;
        try {
          notifyChar = await service.getCharacteristic(
            "00002af0-0000-1000-8000-00805f9b34fb"
          );
        } catch (e) {
          const characteristics = await service.getCharacteristics();
          notifyChar = characteristics.find(
            (c) => c.properties.notify || c.properties.indicate
          );
        }
        if (
          notifyChar &&
          (notifyChar.properties.notify || notifyChar.properties.indicate) &&
          typeof notifyChar.startNotifications === "function"
        ) {
          await notifyChar.startNotifications();
        }
      } catch {
        // Best effort only: continue without notifications.
      }

      await this.initializePrinter();

      this._notify();
      return true;
    } catch (error) {
      this.isConnected = false;
      this._notify();
      throw error;
    }
  }

  // Write using whichever write method this characteristic supports.
  // Prefer write WITH response: the per-chunk ACK is flow control, and
  // cheap printer firmware drops without-response writes it cannot drain
  // fast enough (text vanished, only the final feed command printed).
  async _write(bytes) {
    const characteristic = this.characteristic;
    const properties = characteristic.properties || {};

    if (
      properties.write &&
      typeof characteristic.writeValueWithResponse === "function"
    ) {
      await characteristic.writeValueWithResponse(bytes);
    } else if (
      properties.writeWithoutResponse &&
      typeof characteristic.writeValueWithoutResponse === "function"
    ) {
      await characteristic.writeValueWithoutResponse(bytes);
    } else {
      await characteristic.writeValue(bytes);
    }
  }

  // Send data in small chunks. A single BLE write can carry only about
  // 20 bytes (MTU), so larger writes (the old 100/128-byte chunks) were
  // rejected/truncated by the printer: the paper fed (3-byte feed
  // command) but no text was ever printed.
  async _writeInChunks(data, chunkSize = 20, delayMs = 50) {
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
      await this._write(chunk);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  async initializePrinter() {
    try {
      // Bare init only: ESC @ reset. Everything else (codepage ESC t,
      // print mode ESC !, line spacing ESC 3, alignment ESC a) has been
      // removed one by one because text still printed blank with them.
      const initCommands = new Uint8Array([0x1b, 0x40]);
      await this._write(initCommands);
      await new Promise((resolve) => setTimeout(resolve, 100));
    } catch {
      // Init is best effort; a failed init surfaces on the print write.
    }
  }

  // Previous (working) receipt format: plain text, Customer Information
  // only. This is the format saved in
  // src/pages/orders/components/test.txt (RecipeGenerator.generateReceipt).
  // The canvas/raster (GS v 0) format that replaced it printed blank
  // paper on this printer, so text printing is restored here.
  generateReceiptText(orderData) {
    const lines = [];
    const width = 42;

    // lines.push("Customer Information");
    // lines.push("-".repeat(width));
    lines.push(`Name : ${orderData.name || "N/A"}`);
    lines.push(`Phone : ${orderData.phone || "N/A"}`);
    lines.push(`City : ${orderData.city || "N/A"}`);
    lines.push(`Address : ${orderData.address || "N/A"}`);
    lines.push("");
    lines.push("-".repeat(width));
    lines.push("\n\n\n\n\n");
    return lines.join("\n");
  }

  // Text printing: UTF-8 encode, send in 20-byte chunks (BLE MTU-safe),
  // then feed the paper. Format restored from test.txt printReceipt().
  async printReceipt(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error("Printer not connected");
    }

    // Reset the printer to a known state before printing (the init at
    // connect time may have been lost if the printer slept/reset).
    await this.initializePrinter();

    // Send line by line (with a pause between lines), each line in
    // 20-byte chunks. This mirrors the previously working
    // printReceiptWithLargeFont() in test.txt, which wrote one line at
    // a time with delays instead of streaming the whole receipt.
    const encoder = new TextEncoder();
    const lines = text.split("\n");

    for (const line of lines) {
      // CRLF line endings: some POS58-class firmware only flushes a
      // line on CR+LF; LF alone leaves text buffered and unprinted.
      const data = encoder.encode(line + "\r\n");
      await this._writeInChunks(data, 20, 50);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    const feedCommands = new Uint8Array([0x1b, 0x64, 0x03]);
    await this._write(feedCommands);

    // Cut (GS V 0): some firmware only flushes/prints the buffered
    // job on cut. Harmless on printers without a cutter.
    await this._write(new Uint8Array([0x1d, 0x56, 0x00]));

    return true;
  }

  // Raster receipt (same content as generateReceiptText): this printer
  // ignores ESC/POS text — the Test Print diagnostic showed only the
  // raster segment (C) printing — so receipts are drawn on a canvas and
  // sent as a GS v 0 raster image. Canvas also renders Myanmar customer
  // names/addresses with the browser font, which text mode cannot.
  generateReceiptCanvas(orderData) {
    const data = orderData || {};
    const fontPrimary = '"Pyidaungsu", "Myanmar3", "Segoe UI", sans-serif';

    const canvas = document.createElement("canvas");
    canvas.width = 384; // 58mm width at 203 dpi

    const ctx = canvas.getContext("2d");

    // Wrap a field value to the printable width (per code point, as the
    // previous canvas format did for the address). Fields are drawn
    // left-aligned starting at this margin.
    const marginX = 26;
    const wrapText = (text) => {
      const maxWidth = 384 - marginX * 2;
      const lines = [];
      let currentLine = "";
      for (const char of text) {
        const testLine = currentLine + char;
        if (ctx.measureText(testLine).width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = char;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) lines.push(currentLine);
      return lines.length ? lines : [""];
    };

    // Measure first (setting canvas.height later resets the context).
    ctx.font = `bold 22px ${fontPrimary}`;
    const fieldLines = [
      ...wrapText(`Name : ${data.name || "N/A"}`),
      ...wrapText(`Phone : ${data.phone || "N/A"}`),
      ...wrapText(`City : ${data.city || "N/A"}`),
      ...wrapText(`Address : ${data.address || "N/A"}`),
    ];

    const lineHeight = 36;
    const firstLineY = 112;
    canvas.height = firstLineY + fieldLines.length * lineHeight + 72;

    // Clear canvas to pure white (transparent pixels read as black).
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";

    ctx.font = `bold 32px ${fontPrimary}`;
    ctx.fillText("Z Collection", canvas.width / 2, 48);

    // Thin rule under the title.
    ctx.fillRect(marginX, 64, canvas.width - marginX * 2, 2);

    ctx.font = `bold 22px ${fontPrimary}`;
    ctx.textAlign = "left";
    fieldLines.forEach((line, index) => {
      ctx.fillText(line, marginX, firstLineY + index * lineHeight);
    });

    return canvas;
  }

  // Pick the largest chunk this connection accepts without error,
  // probing with a harmless packet (ESC @ + ESC d 0 = feed 0 lines).
  // Capped at 48 bytes (one raster row); falls back to the proven-safe
  // 20 bytes when the link rejects larger writes. Note: accepting a
  // write here only proves the BLE stack will carry that size — pacing
  // in printReceiptWithCanvas keeps the byte rate low enough for the
  // printer's UART bridge.
  async _probeChunkSize() {
    for (const size of [48, 20]) {
      const probe = new Uint8Array(size);
      probe[0] = 0x1b;
      probe[1] = 0x40;
      for (let i = 2; i + 2 < probe.length; i += 3) {
        probe[i] = 0x1b;
        probe[i + 1] = 0x64;
        probe[i + 2] = 0x00;
      }
      try {
        await this._write(probe);
        return size;
      } catch {
        // fall through to the next smaller size
      }
    }
    return 20;
  }

  async printReceiptWithCanvas(orderData) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error("Printer not connected");
    }

    await this.initializePrinter();

    const canvas = this.generateReceiptCanvas(orderData);
    // Send only bands containing ink (see convertCanvasToEscPosBanded):
    // most of the canvas is all-white rows that raster would otherwise
    // transmit 48 zero bytes at a time. Keep 12 blank rows between
    // bands so the printed lines keep generous spacing, and 96 blank
    // rows after the last line (Address) as space below it.
    const imageBuffer = this.convertCanvasToEscPosBanded(canvas, 12, 96);

    // 20-byte writes are the proven-safe transport (Test Print segment
    // C), but they are slow; use up to 48-byte writes when this link
    // accepts them (probed above), with 5ms pacing so the printer's
    // UART bridge is not flooded. Each write-with-response still waits
    // for the printer's ACK before the next chunk.
    const chunkSize = await this._probeChunkSize();
    const delayMs = chunkSize > 20 ? 5 : 0;
    await this._writeInChunks(imageBuffer, chunkSize, delayMs);
    await this._write(new Uint8Array([0x1b, 0x64, 0x03])); // feed
    await this._write(new Uint8Array([0x1d, 0x56, 0x00])); // cut

    return true;
  }

  // Convert a canvas into ESC/POS raster commands (GS v 0). Used by the
  // printer test print to check whether this printer prints images.
  convertCanvasToEscPos(canvas) {
    const ctx = canvas.getContext("2d");
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    const widthBytes = Math.ceil(canvas.width / 8);
    const escPosData = [];

    escPosData.push(
      0x1d,
      0x76,
      0x30,
      0,
      widthBytes & 0xff,
      (widthBytes >> 8) & 0xff,
      canvas.height & 0xff,
      (canvas.height >> 8) & 0xff
    );

    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < widthBytes; x++) {
        escPosData.push(this._rasterRowByte(data, canvas.width, widthBytes, y, x));
      }
    }
    return new Uint8Array(escPosData);
  }

  _rasterRowByte(data, canvasWidth, widthBytes, y, byteIndex) {
    let byte = 0;
    for (let bit = 0; bit < 8; bit++) {
      const pixelX = byteIndex * 8 + bit;
      if (pixelX < canvasWidth) {
        const pixelIndex = (y * canvasWidth + pixelX) * 4;
        if (data[pixelIndex] < 128) {
          byte |= 1 << (7 - bit);
        }
      }
    }
    return byte;
  }

  // Like convertCanvasToEscPos, but emit one GS v 0 command per band of
  // rows that contain ink, skipping long all-white gaps (keeping
  // blankRowsToKeep blank rows between bands). Receipt canvases are
  // mostly white space, so this typically cuts the bytes to transmit —
  // and therefore the print time — by more than half, at the cost of
  // tighter spacing between lines.
  convertCanvasToEscPosBanded(canvas, blankRowsToKeep = 8, trailingBlankRows = blankRowsToKeep) {
    const ctx = canvas.getContext("2d");
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const widthBytes = Math.ceil(canvas.width / 8);

    const rowHasInk = (y) => {
      for (let x = 0; x < canvas.width; x++) {
        if (data[(y * canvas.width + x) * 4] < 128) return true;
      }
      return false;
    };

    const bands = [];
    let y = 0;
    while (y < canvas.height) {
      if (!rowHasInk(y)) {
        y++;
        continue;
      }
      const start = y;
      let lastInk = y;
      y++;
      while (y < canvas.height) {
        if (rowHasInk(y)) {
          lastInk = y;
          y++;
        } else if (y - lastInk > blankRowsToKeep) {
          break;
        } else {
          y++;
        }
      }
      bands.push([start, Math.min(canvas.height, lastInk + 1 + blankRowsToKeep)]);
    }

    // Keep extra blank rows after the last band (the final field line),
    // giving printed space below it before the feed/cut.
    if (bands.length && trailingBlankRows > blankRowsToKeep) {
      const last = bands[bands.length - 1];
      last[1] = Math.min(
        canvas.height,
        last[1] + (trailingBlankRows - blankRowsToKeep)
      );
    }

    const out = [];
    for (const [start, end] of bands) {
      const bandHeight = end - start;
      out.push(
        0x1d,
        0x76,
        0x30,
        0,
        widthBytes & 0xff,
        (widthBytes >> 8) & 0xff,
        bandHeight & 0xff,
        (bandHeight >> 8) & 0xff
      );
      for (let row = start; row < end; row++) {
        for (let x = 0; x < widthBytes; x++) {
          out.push(this._rasterRowByte(data, canvas.width, widthBytes, row, x));
        }
      }
    }
    return new Uint8Array(out);
  }

  disconnect() {
    if (this.device && this.device.gatt) {
      try {
        this.device.gatt.disconnect();
      } catch {
        // Already disconnected; state is cleared below either way.
      }
    }
    this.isConnected = false;
    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.deviceName = null;
    this._notify();
  }

  getDeviceName() {
    return this.deviceName;
  }

  isPrinterConnected() {
    return this.isConnected;
  }
}

export default BluetoothPrinterService;
