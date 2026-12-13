// services/BluetoothPrinterService.js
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
    try {
      if (!navigator.bluetooth) {
        throw new Error("Web Bluetooth is not supported in this browser");
      }

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          "000018f0-0000-1000-8000-00805f9b34fb",
          "000018f1-0000-1000-8000-00805f9b34fb",
        ],
      });

      return device;
    } catch (error) {
      console.error("Request device error:", error);
      throw error;
    }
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

      if (device.gatt && device.gatt.connected) {
        this.isConnected = true;
        this._notify();
        return true;
      }

      this.server = await this.device.gatt.connect();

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

      await this.initializePrinter();

      this._notify();
      return true;
    } catch (error) {
      console.error("Connection error:", error);
      this.isConnected = false;
      this._notify();
      throw error;
    }
  }

  async initializePrinter() {
    try {
      const initCommands = new Uint8Array([
        0x1b, 0x40, 0x1b, 0x33, 0x18, 0x1b, 0x61, 0x00, 0x1b, 0x74, 0x11, 0x1b,
        0x21, 0x11,
      ]);
      await this.characteristic.writeValue(initCommands);
      await new Promise((resolve) => setTimeout(resolve, 100));
    } catch (error) {
      console.error("Printer initialization error:", error);
    }
  }

  // Helper to convert HTML5 canvas image context into ESC/POS raster bit image commands (GS v 0)
  convertCanvasToEscPos(canvas) {
    const ctx = canvas.getContext("2d");
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    const widthBytes = Math.ceil(canvas.width / 8);
    const escPosData = [];

    // ESC/POS Command: GS v 0 m xL xH yL yH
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
        let byte = 0;
        for (let bit = 0; bit < 8; bit++) {
          const pixelX = x * 8 + bit;
          if (pixelX < canvas.width) {
            const pixelIndex = (y * canvas.width + pixelX) * 4;
            const isBlack = data[pixelIndex] < 128; // Simple thresholding
            if (isBlack) {
              byte |= 1 << (7 - bit);
            }
          }
        }
        escPosData.push(byte);
      }
    }
    return new Uint8Array(escPosData);
  }

  // Generate receipt as canvas image with large text
  generateReceiptCanvas(orderData) {
    const canvas = document.createElement("canvas");
    canvas.width = 384; // 58mm width
    canvas.height = 400; // Increased height for Myanmar text

    const ctx = canvas.getContext("2d");

    // Clear Canvas to Pure White
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000000";

    const fontPrimary = '"Pyidaungsu", "Myanmar3", "Segoe UI", sans-serif';
    ctx.textAlign = "center";

    // Title - Shop Name (BIG & BOLD)
    ctx.font = `bold 32px ${fontPrimary}`;
    ctx.fillText("Z Collection", 192, 50);

    // Divider line
    ctx.font = `bold 16px ${fontPrimary}`;
    ctx.fillText("=========================", 192, 80);

    // Customer Name
    ctx.font = `bold 22px ${fontPrimary}`;
    ctx.fillText(`အမည် - ${orderData.name || "N/A"}`, 192, 120);

    // Phone
    ctx.font = `bold 22px ${fontPrimary}`;
    ctx.fillText(`ဖုန်း - ${orderData.phone || "N/A"}`, 192, 160);

    ctx.font = `bold 22px ${fontPrimary}`;
    const address = `လိပ်စာ - ${orderData.address}၊ ${orderData.city || ""}`;
    const maxWidth = 340;
    let lines = [];
    let currentLine = "";

    for (let char of address) {
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = char;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    let yPos = 200;
    lines.forEach((line, index) => {
      ctx.fillText(line, 192, yPos + index * 28);
    });
    const summaryY = 200 + lines.length * 28 + 30;
    ctx.font = `bold 20px ${fontPrimary}`;
    ctx.fillText("-------------------------", 192, summaryY);

    return canvas;
  }

  async printReceiptWithCanvas(orderData) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error("Printer not connected");
    }

    try {
      // Generate canvas with receipt data
      const canvas = this.generateReceiptCanvas(orderData);

      // Convert canvas to ESC/POS image commands
      const imageBuffer = this.convertCanvasToEscPos(canvas);

      // Send image data in chunks
      const CHUNK_SIZE = 128;
      for (let i = 0; i < imageBuffer.length; i += CHUNK_SIZE) {
        const chunk = imageBuffer.slice(i, i + CHUNK_SIZE);
        await this.characteristic.writeValue(chunk);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }

      // Feed and cut commands
      const feedCommand = new Uint8Array([0x1b, 0x64, 0x04]);
      await this.characteristic.writeValue(feedCommand);
      await new Promise((resolve) => setTimeout(resolve, 50));

      return true;
    } catch (error) {
      console.error("Print error:", error);
      throw error;
    }
  }

  disconnect() {
    if (this.device && this.device.gatt) {
      try {
        this.device.gatt.disconnect();
      } catch (e) {
        console.error("Disconnect error:", e);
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
