// src/services/BluetoothPrinterService.js
class BluetoothPrinterService {
  static instance = null;

  constructor() {
    if (BluetoothPrinterService.instance) {
      return BluetoothPrinterService.instance;
    }

    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.service = null;
    this.isConnected = false;
    this.deviceName = null;
    this.isMobile = this.detectMobile();

    BluetoothPrinterService.instance = this;
  }

  static getInstance() {
    if (!BluetoothPrinterService.instance) {
      BluetoothPrinterService.instance = new BluetoothPrinterService();
    }
    return BluetoothPrinterService.instance;
  }

  detectMobile() {
    return /Android|iPhone|iPad|iPod|BlackBerry|Windows Phone/i.test(navigator.userAgent);
  }

  // Check if Web Bluetooth is supported
  isSupported() {
    return !!navigator.bluetooth;
  }

  // Request Bluetooth device (opens system dialog)
  async requestDevice() {
    try {
      if (!this.isSupported()) {
        throw new Error('Web Bluetooth is not supported in this browser. Please use Chrome, Edge, or Opera.');
      }

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb', // Printer service
          '000018f1-0000-1000-8000-00805f9b34fb'  // Alternative printer service
        ]
      });

      return device;
    } catch (error) {
      console.error('Request device error:', error);
      throw error;
    }
  }

  // Connect to printer
  async connectToDevice(device) {
    try {
      if (!device) {
        // If no device provided, request one
        device = await this.requestDevice();
      }

      this.device = device;
      this.deviceName = device.name || 'Printer';

      // Connect to GATT server
      this.server = await this.device.gatt.connect();

      // Try to find printer service
      let service = null;
      try {
        service = await this.server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      } catch (e) {
        // Try alternative service UUID
        try {
          service = await this.server.getPrimaryService('000018f1-0000-1000-8000-00805f9b34fb');
        } catch (e2) {
          // Search for any service with writable characteristic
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
      }

      if (!service) {
        throw new Error('No printer service found');
      }

      this.service = service;

      // Get writable characteristic
      let characteristic = null;
      try {
        characteristic = await service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
      } catch (e) {
        try {
          characteristic = await service.getCharacteristic('00002af0-0000-1000-8000-00805f9b34fb');
        } catch (e2) {
          const characteristics = await service.getCharacteristics();
          for (const c of characteristics) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              characteristic = c;
              break;
            }
          }
        }
      }

      if (!characteristic) {
        throw new Error('No writable characteristic found');
      }

      this.characteristic = characteristic;
      this.isConnected = true;

      // Initialize printer with proper settings for Myanmar
      await this.initializePrinter();

      return true;
    } catch (error) {
      console.error('Connection error:', error);
      this.isConnected = false;
      throw error;
    }
  }

  // Initialize printer with proper settings for Myanmar
  async initializePrinter() {
    try {
      const initCommands = new Uint8Array([
        0x1b, 0x40,        // Initialize printer
        0x1b, 0x33, 0x18,  // Set line spacing (24 for better readability)
        0x1b, 0x61, 0x00,  // Left alignment
        0x1b, 0x74, 0x11,  // Set character code table (supports extended characters)
        0x1d, 0x21, 0x00,  // Character size normal
        0x1b, 0x52, 0x0b,  // Set international character set
      ]);
      
      await this.characteristic.writeValue(initCommands);
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error('Printer initialization error:', error);
    }
  }

  // Print text with Myanmar language support using UTF-8 encoding
  async printMyanmarText(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error('Printer not connected');
    }

    try {
      // Convert text to UTF-8 bytes (supports Myanmar characters)
      const encoder = new TextEncoder();
      const bytes = encoder.encode(text);

      // Split into chunks for reliable transmission
      const chunkSize = 100;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.slice(i, Math.min(i + chunkSize, bytes.length));
        await this.characteristic.writeValue(chunk);
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Feed paper (add extra lines)
      const feedCommands = new Uint8Array([0x1b, 0x64, 0x05]);
      await this.characteristic.writeValue(feedCommands);

      return true;
    } catch (error) {
      console.error('Print error:', error);
      throw error;
    }
  }

  // Alias for printMyanmarText
  async printReceipt(text) {
    return this.printMyanmarText(text);
  }

  // Test print with Myanmar text
  async testPrint() {
    const testText = `
================================
   အော်ဒါစမ်းသပ်ပုံနှိပ်ခြင်း
   TEST PRINT
================================
မင်္ဂလာပါ! 
ဤသည်မှာ မြန်မာစာဖြင့် 
စမ်းသပ်ပုံနှိပ်ခြင်းဖြစ်ပါသည်။
Hello! This is a test print
with Myanmar language support.
================================
Thank you for testing!
    `;
    
    return this.printMyanmarText(testText);
  }

  // Disconnect from printer
  disconnect() {
    if (this.device && this.device.gatt) {
      try {
        this.device.gatt.disconnect();
      } catch (e) {
        console.error('Disconnect error:', e);
      }
    }
    
    this.isConnected = false;
    this.device = null;
    this.server = null;
    this.service = null;
    this.characteristic = null;
    this.deviceName = null;
  }

  getDeviceName() {
    return this.deviceName;
  }

  isPrinterConnected() {
    return this.isConnected;
  }

  isMobileDevice() {
    return this.isMobile;
  }
}

export default BluetoothPrinterService;