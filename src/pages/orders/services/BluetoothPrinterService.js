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

  // Previous (working) receipt format: plain text, Customer Information
  // only. This is the format saved in
  // src/pages/orders/components/test.txt (RecipeGenerator.generateReceipt).
  // The canvas/raster (GS v 0) format that replaced it printed blank
  // paper on this printer, so text printing is restored here.
  generateReceiptText(orderData) {
    const lines = [];
    const width = 42;

    lines.push("Customer Information");
    lines.push("-".repeat(width));
    lines.push(`Name : ${orderData.name || "N/A"}`);
    lines.push(`Phone : ${orderData.phone || "N/A"}`);
    lines.push(`City : ${orderData.city || "N/A"}`);
    lines.push(`Address : ${orderData.address || "N/A"}`);
    lines.push("");
    lines.push("-".repeat(width));
    lines.push("\n\n\n");
    return lines.join("\n");
  }

  // Previous (working) text printing: UTF-8 encode, send in 100-byte
  // chunks, then feed the paper. Restored from test.txt printReceipt().
  async printReceipt(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error("Printer not connected");
    }

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);

      const chunkSize = 100;
      for (let i = 0; i < data.length; i += chunkSize) {
        const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
        await this.characteristic.writeValue(chunk);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }

      const feedCommands = new Uint8Array([0x1b, 0x64, 0x03]);
      await this.characteristic.writeValue(feedCommands);

      return true;
    } catch (error) {
      console.error("Print error:", error);
      throw error;
    }
  }

  // Kept under its existing name so the current callers
  // (create_order.jsx, detail.jsx) work unchanged, but it now prints the
  // previous text format instead of sending a canvas raster image
  // (which came out as empty paper).
  async printReceiptWithCanvas(orderData) {
    const receiptText = this.generateReceiptText(orderData || {});
    return this.printReceipt(receiptText);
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
