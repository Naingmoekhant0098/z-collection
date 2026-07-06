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

  isSupported() {
    return !!navigator.bluetooth;
  }

  async requestDevice() {
    try {
      if (!this.isSupported()) {
        throw new Error('Web Bluetooth is not supported in this browser');
      }

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          '000018f1-0000-1000-8000-00805f9b34fb'
        ]
      });

      return device;
    } catch (error) {
      console.error('Request device error:', error);
      throw error;
    }
  }

  async connectToDevice(device) {
    try {
      if (!device) {
        device = await this.requestDevice();
      }

      this.device = device;
      this.deviceName = device.name || 'Printer';
      this.server = await this.device.gatt.connect();

      let service = null;
      try {
        service = await this.server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
      } catch (e) {
        try {
          service = await this.server.getPrimaryService('000018f1-0000-1000-8000-00805f9b34fb');
        } catch (e2) {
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

      // Initialize printer with proper settings
      await this.initializePrinter();

      return true;
    } catch (error) {
      console.error('Connection error:', error);
      this.isConnected = false;
      throw error;
    }
  }

  async initializePrinter() {
    try {
      // Initialize printer with ESC/POS commands
      const initCommands = new Uint8Array([
        0x1b, 0x40,        // Initialize printer
        0x1b, 0x33, 0x18,  // Set line spacing
        0x1b, 0x61, 0x00,  // Left alignment
        0x1b, 0x74, 0x11,  // Set character code table to PC437 (supports extended ASCII)
        0x1d, 0x21, 0x00,  // Character size normal
        0x1b, 0x52, 0x0b,  // Set international character set
      ]);
      
      await this.characteristic.writeValue(initCommands);
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error('Printer initialization error:', error);
    }
  }

  // Method 1: Convert Myanmar text to CP437 (most compatible)
  myanmarToCP437(text) {
    // CP437 character mapping for common Myanmar characters
    const map = {
      // Myanmar consonants
      'က': '\x80', 'ခ': '\x81', 'ဂ': '\x82', 'ဃ': '\x83', 'င': '\x84',
      'စ': '\x85', 'ဆ': '\x86', 'ဇ': '\x87', 'ဈ': '\x88', 'ဉ': '\x89',
      'ည': '\x8A', 'ဋ': '\x8B', 'ဌ': '\x8C', 'ဍ': '\x8D', 'ဎ': '\x8E',
      'ဏ': '\x8F', 'တ': '\x90', 'ထ': '\x91', 'ဒ': '\x92', 'ဓ': '\x93',
      'န': '\x94', 'ပ': '\x95', 'ဖ': '\x96', 'ဗ': '\x97', 'ဘ': '\x98',
      'မ': '\x99', 'ယ': '\x9A', 'ရ': '\x9B', 'လ': '\x9C', 'ဝ': '\x9D',
      'သ': '\x9E', 'ဟ': '\x9F', 'ဠ': '\xA0', 'အ': '\xA1',
      
      // Myanmar vowels
      'ာ': '\xA2', 'ိ': '\xA3', 'ီ': '\xA4', 'ု': '\xA5', 'ူ': '\xA6',
      'ေ': '\xA7', 'ဲ': '\xA8', 'ံ': '\xA9', '့': '\xAA', 'း': '\xAB',
      
      // Myanmar numbers
      '၀': '\xB0', '၁': '\xB1', '၂': '\xB2', '၃': '\xB3',
      '၄': '\xB4', '၅': '\xB5', '၆': '\xB6', '၇': '\xB7',
      '၈': '\xB8', '၉': '\xB9',
      
      // Common punctuation
      '၊': '\xAC', '။': '\xAD',
      
      // English letters (keep as is)
      'a': 'a', 'b': 'b', 'c': 'c', 'd': 'd', 'e': 'e',
      'f': 'f', 'g': 'g', 'h': 'h', 'i': 'i', 'j': 'j',
      'k': 'k', 'l': 'l', 'm': 'm', 'n': 'n', 'o': 'o',
      'p': 'p', 'q': 'q', 'r': 'r', 's': 's', 't': 't',
      'u': 'u', 'v': 'v', 'w': 'w', 'x': 'x', 'y': 'y', 'z': 'z',
      
      // Numbers
      '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
      '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
      
      // Special characters
      ' ': ' ', '.': '.', ',': ',', '-': '-', '_': '_',
      ':': ':', ';': ';', '!': '!', '?': '?', '@': '@',
      '#': '#', '$': '$', '%': '%', '^': '^', '&': '&',
      '*': '*', '(': '(', ')': ')', '+': '+', '=': '=',
      '/': '/', '\\': '\\', '|': '|', '"': '"', "'": "'",
    };

    let result = '';
    for (const char of text) {
      // Try to find character in map, if not found, keep as is
      // This will handle English text and numbers properly
      if (char in map) {
        result += map[char];
      } else {
        // Check if it's ASCII (English)
        if (char.charCodeAt(0) < 128) {
          result += char;
        }
        // For any other character (like emojis), try to find best match
        else {
          // Use a fallback character
          result += '?';
        }
      }
    }
    return result;
  }

  // Method 2: Print using CP437 encoding (Best for Myanmar)
  async printMyanmarTextCP437(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error('Printer not connected');
    }

    try {
      // Convert Myanmar text to CP437
      const encodedText = this.myanmarToCP437(text);
      
      // Convert to bytes using Latin-1 encoding (CP437 is Latin-1 compatible)
      const bytes = new Uint8Array(encodedText.length);
      for (let i = 0; i < encodedText.length; i++) {
        bytes[i] = encodedText.charCodeAt(i);
      }

      // Send to printer
      const chunkSize = 100;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.slice(i, Math.min(i + chunkSize, bytes.length));
        await this.characteristic.writeValue(chunk);
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Feed paper
      const feedCommands = new Uint8Array([0x1b, 0x64, 0x05]);
      await this.characteristic.writeValue(feedCommands);

      return true;
    } catch (error) {
      console.error('Print error:', error);
      throw error;
    }
  }

  // Method 3: Print using UTF-8 (for printers that support Unicode)
  async printMyanmarTextUTF8(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error('Printer not connected');
    }

    try {
      // Use UTF-8 encoding
      const encoder = new TextEncoder();
      const bytes = encoder.encode(text);

      // Send to printer
      const chunkSize = 100;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.slice(i, Math.min(i + chunkSize, bytes.length));
        await this.characteristic.writeValue(chunk);
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Feed paper
      const feedCommands = new Uint8Array([0x1b, 0x64, 0x05]);
      await this.characteristic.writeValue(feedCommands);

      return true;
    } catch (error) {
      console.error('Print error:', error);
      throw error;
    }
  }

  // Main print method - tries multiple encodings
  async printMyanmarText(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error('Printer not connected');
    }

    try {
      // Try CP437 first (most compatible)
      await this.printMyanmarTextCP437(text);
      return true;
    } catch (error) {
      console.log('CP437 failed, trying UTF-8:', error);
      // If CP437 fails, try UTF-8
      try {
        await this.printMyanmarTextUTF8(text);
        return true;
      } catch (error2) {
        console.log('UTF-8 failed:', error2);
        throw new Error('Failed to print Myanmar text. Please try a different printer.');
      }
    }
  }

  // Alias for backward compatibility
  async printReceipt(text) {
    return this.printMyanmarText(text);
  }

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