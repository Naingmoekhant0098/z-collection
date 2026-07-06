// // // // import { Encoder } from "@point-of-sale/receipt-printer-encoder";

// // // // let device = null;
// // // // let characteristic = null;

// // // // const SERVICE_UUID = 0xffe0;
// // // // const CHARACTERISTIC_UUID = 0xffe1;

// // // // export async function connectPrinter() {
// // // //   try {
// // // //     // Already connected
// // // //     if (
// // // //       device &&
// // // //       device.gatt &&
// // // //       device.gatt.connected &&
// // // //       characteristic
// // // //     ) {
// // // //       return characteristic;
// // // //     }

// // // //     // Try previously authorized devices
// // // //     const devices = await navigator.bluetooth.getDevices();

// // // //     if (devices.length > 0) {
// // // //       device = devices[0];
// // // //     } else {
// // // //       // First time only
// // // //       device = await navigator.bluetooth.requestDevice({
// // // //         acceptAllDevices: true,
// // // //         optionalServices: [SERVICE_UUID],
// // // //       });
// // // //     }

// // // //     const server = await device.gatt.connect();

// // // //     const service = await server.getPrimaryService(SERVICE_UUID);

// // // //     characteristic = await service.getCharacteristic(
// // // //       CHARACTERISTIC_UUID
// // // //     );

// // // //     console.log("Printer Connected");

// // // //     return characteristic;
// // // //   } catch (err) {
// // // //     console.error(err);
// // // //     throw err;
// // // //   }
// // // // }

// // // // async function writeChunks(characteristic, bytes) {
// // // //   const chunkSize = 20;

// // // //   for (let i = 0; i < bytes.length; i += chunkSize) {
// // // //     const chunk = bytes.slice(i, i + chunkSize);

// // // //     await characteristic.writeValueWithoutResponse(chunk);

// // // //     await new Promise((r) => setTimeout(r, 20));
// // // //   }
// // // // }

// // // // export async function printShippingLabel(data) {
// // // //   const characteristic = await connectPrinter();

// // // //   const encoder = new Encoder();

// // // //   const bytes = encoder
// // // //     .initialize()
// // // //     .align("center")
// // // //     .bold(true)
// // // //     .line("Shipping Label")
// // // //     .newline()
// // // //     .bold(false)
// // // //     .align("left")
// // // //     .line(`Name : ${data.name}`)
// // // //     .line(`Phone: ${data.phone}`)
// // // //     .newline()
// // // //     .line("Address")
// // // //     .line(data.address)
// // // //     .newline()
// // // //     .newline()
// // // //     .cut()
// // // //     .encode();

// // // //   await writeChunks(characteristic, bytes);
// // // // }

// // // // import ReceiptPrinterEncoder from "@point-of-sale/receipt-printer-encoder";

// // // // let device = null;
// // // // let characteristic = null;

// // // // const SERVICE_UUID = 0xffe0;
// // // // const CHARACTERISTIC_UUID = 0xffe1;

// // // // export async function connectPrinter() {
// // // //   try {
// // // //     if (device && device.gatt?.connected && characteristic) {
// // // //       return characteristic;
// // // //     }

// // // //     const devices = await navigator.bluetooth.getDevices();

// // // //     if (devices.length > 0) {
// // // //       device = devices[0];
// // // //     } else {
// // // //       device = await navigator.bluetooth.requestDevice({
// // // //         acceptAllDevices: true,
// // // //         optionalServices: [SERVICE_UUID],
// // // //       });
// // // //     }

// // // //     const server = await device.gatt.connect();
// // // //     const service = await server.getPrimaryService(SERVICE_UUID);
// // // //     characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

// // // //     return characteristic;
// // // //   } catch (err) {
// // // //     console.error("Printer connection failed:", err);
// // // //     throw err;
// // // //   }
// // // // }

// // // // // ESC/POS chunk writer (important for Bluetooth printers)
// // // // async function writeChunks(characteristic, bytes) {
// // // //   const chunkSize = 20;

// // // //   for (let i = 0; i < bytes.length; i += chunkSize) {
// // // //     const chunk = bytes.slice(i, i + chunkSize);
// // // //     await characteristic.writeValueWithoutResponse(chunk);
// // // //     await new Promise((r) => setTimeout(r, 30));
// // // //   }
// // // // }

// // // // export async function printShippingLabel({ name, phone, address }) {
// // // //   const characteristic = await connectPrinter();

// // // //   const encoder = new ReceiptPrinterEncoder();

// // // //   const bytes = encoder
// // // //     .initialize()
// // // //     .align("center")
// // // //     .bold(true)
// // // //     .line("SHIPPING LABEL")
// // // //     .bold(false)
// // // //     .line("------------------------")
// // // //     .newline()

// // // //     .align("left")
// // // //     .bold(true)
// // // //     .line("Customer Info")
// // // //     .bold(false)

// // // //     .line(`Name  : ${name}`)
// // // //     .line(`Phone : ${phone}`)
// // // //     .newline()

// // // //     .bold(true)
// // // //     .line("Address")
// // // //     .bold(false)
// // // //     .line(address)

// // // //     .newline()
// // // //     .line("------------------------")
// // // //     .newline()
// // // //     .cut()
// // // //     .encode();

// // // //   await writeChunks(characteristic, bytes);
// // // // }



// // // import ReceiptPrinterEncoder from "@point-of-sale/receipt-printer-encoder";

// // // let device = null;
// // // let characteristic = null;

// // // const SERVICE_UUID = 0xffe0;
// // // const CHARACTERISTIC_UUID = 0xffe1;

// // // /**
// // //  * Connect printer (first time = user must select)
// // //  * After that, reuse stored device
// // //  */
// // // export async function connectPrinter() {
// // //   try {
// // //     // If we already have characteristic, try reuse
// // //     if (characteristic) return characteristic;

// // //     // If device exists, try reconnect silently
// // //     if (device) {
// // //       try {
// // //         const server = await device.gatt.connect();
// // //         const service = await server.getPrimaryService(SERVICE_UUID);
// // //         characteristic = await service.getCharacteristic(
// // //           CHARACTERISTIC_UUID
// // //         );
// // //         return characteristic;
// // //       } catch (e) {
// // //         console.warn("Reconnect failed, resetting device...", e);
// // //         device = null;
// // //         characteristic = null;
// // //       }
// // //     }

// // //     // FIRST TIME CONNECTION (required user gesture)
// // //     device = await navigator.bluetooth.requestDevice({
// // //       acceptAllDevices: true,
// // //       optionalServices: [SERVICE_UUID],
// // //     });

// // //     const server = await device.gatt.connect();
// // //     const service = await server.getPrimaryService(SERVICE_UUID);
// // //     characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

// // //     return characteristic;
// // //   } catch (err) {
// // //     console.error("Printer connection failed:", err);
// // //     throw err;
// // //   }
// // // }

// // // export async function reconnectPrinterSilently() {
// // //   try {
// // //     if (!device) return;

// // //     const server = await device.gatt.connect();
// // //     const service = await server.getPrimaryService(SERVICE_UUID);
// // //     characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

// // //     console.log("Printer reconnected silently");
// // //     return characteristic;
// // //   } catch (err) {
// // //     console.log("Silent reconnect failed:", err);
// // //   }
// // // }



// // // /**
// // //  * Bluetooth ESC/POS chunk writer (IMPORTANT)
// // //  */
// // // async function writeChunks(characteristic, bytes) {
// // //   const chunkSize = 20;

// // //   for (let i = 0; i < bytes.length; i += chunkSize) {
// // //     const chunk = bytes.slice(i, i + chunkSize);

// // //     await characteristic.writeValueWithoutResponse(chunk);

// // //     await new Promise((r) => setTimeout(r, 20));
// // //   }
// // // }

// // // /**
// // //  * Print shipping label
// // //  */
// // // export async function printShippingLabel({ name, phone, address }) {
// // //   const characteristic = await connectPrinter();

// // //   const encoder = new ReceiptPrinterEncoder();

// // //   const bytes = encoder
// // //     .initialize()
// // //     .align("center")
// // //     .bold(true)
// // //     .line("SHIPPING LABEL")
// // //     .bold(false)
// // //     .line("------------------------")
// // //     .newline()

// // //     .align("left")
// // //     .bold(true)
// // //     .line("Customer Info")
// // //     .bold(false)

// // //     .line(`Name  : ${name || "-"}`)
// // //     .line(`Phone : ${phone || "-"}`)
// // //     .newline()

// // //     .bold(true)
// // //     .line("Address")
// // //     .bold(false)
// // //     .line(address || "-")

// // //     .newline()
// // //     .line("------------------------")
// // //     .newline()
// // //     .newline()
// // //     .cut()
// // //     .encode();

// // //   await writeChunks(characteristic, bytes);
// // // }

// // import qz from "qz-tray";

// // // ----------------------------
// // // INIT QZ CONNECTION
// // // ----------------------------
// // export async function connectQZ() {
// //   try {
// //     if (!qz.websocket.isActive()) {
// //       await qz.websocket.connect();
// //       console.log("QZ Connected");
// //     }
// //     return true;
// //   } catch (err) {
// //     console.error("QZ connection failed", err);
// //     throw err;
// //   }
// // }

// // // ----------------------------
// // // GET DEFAULT PRINTER
// // // ----------------------------
// // export async function getPrinter() {
// //   const printers = await qz.printers.getAvailable();
// //   console.log("Printers:", printers);

// //   // change this to your printer name if needed
// //   return printers[0];
// // }

// // // ----------------------------
// // // PRINT SHIPPING LABEL
// // // ----------------------------
// // export async function printShippingLabel({ name, phone, address }) {
// //   await connectQZ();

// //   const printer = await getPrinter();

// //   const config = qz.configs.create(printer);

// //   const data = [
// //     "\x1B\x40", // reset printer

// //     "\x1B\x61\x01", // center
// //     "SHIPPING LABEL\n",
// //     "----------------------\n",

// //     "\x1B\x61\x00", // left align
// //     `Name  : ${name}\n`,
// //     `Phone : ${phone}\n`,
// //     "\nAddress:\n",
// //     `${address}\n`,

// //     "\n\n\n",
// //     "\x1D\x56\x41\x10", // cut paper
// //   ];

// //   return qz.print(config, data);
// // }


// import * as qz from "qz-tray";

// export async function connectQZ() {
//   try {
//     if (qz.websocket.isActive()) return;

//     await qz.websocket.connect({
//       host: "localhost",
//       port: 8181,
//       usingSecure: false
//     });

//     console.log("QZ connected ✅");
//   } catch (err) {
//     console.error("QZ connect failed:", err);
//     throw new Error("QZ Tray not running or not installed");
//   }
// }
// // print function
// export async function printShippingLabel(data) {
//   await connectQZ();

//   const config = qz.configs.create("YOUR_PRINTER_NAME");

//   const dataToPrint = [
//     "\x1B\x40", // init ESC/POS
//     "====================\n",
//     "   SHIPPING LABEL   \n",
//     "====================\n\n",
//     `Name   : ${data.name}\n`,
//     `Phone  : ${data.phone}\n`,
//     `Addr   : ${data.address}\n\n`,
//     "\x1D\x56\x00" // cut paper
//   ];

//   return qz.print(config, dataToPrint);
// }



// utils/printetr.js
import EscPosEncoder from 'esc-pos-encoder';

let cachedCharacteristic = null;

/**
 * 1. THE DISCOVERY AND CONNECTION FUNCTION
 * This function will scan, connect, and console.log the exact UUID you need.
 */
export async function connectBluetoothPrinter() {
  if (cachedCharacteristic) return cachedCharacteristic;

  try {
    console.log("Opening browser bluetooth prompt...");
    
    // We request ALL devices, but we MUST tell the browser to look for 
    // common vendor service IDs, otherwise it hides them from web apps.
    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '00001101-0000-1000-8000-00805f9b34fb', // Standard SPP
        '000018f0-0000-1000-8000-00805f9b34fb', // Generic Media/Printer
        '49535343-fe7d-4ae5-8fa9-9fafd205e455', // Common Microchip / ISSC chips
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2'  // Common cheap 58mm/80mm BLE chips
      ]
    });

    console.log(`✅ Connected to device name: ${device.name}`);
    
    const server = await device.gatt.connect();
    console.log("GATT Server connected. Fetching active services...");

    // Find all primary services allowed by the browser
    const services = await server.getPrimaryServices();
    
    if (services.length === 0) {
      throw new Error("No accessible services found. Your printer might be Bluetooth Classic only (Not BLE).");
    }

    let writeChar = null;

    // Loop through discovered services to automatically find a writable channel
    for (const service of services) {
      console.log(` Inspecting Service UUID: ${service.uuid}`);
      try {
        const characteristics = await service.getCharacteristics();
        for (const char of characteristics) {
          console.log(`   -> Found Characteristic: ${char.uuid} [Write: ${char.properties.write || char.properties.writeWithoutResponse}]`);
          if (char.properties.write || char.properties.writeWithoutResponse) {
            writeChar = char;
            console.log(`🎯 TARGET ACQUIRED! Using characteristic: ${char.uuid}`);
            break;
          }
        }
      } catch (e) {
        // Skip protected system services
        continue;
      }
      if (writeChar) break;
    }

    if (!writeChar) {
      throw new Error("Connected to printer, but couldn't find a configuration channel that accepts 'Write' commands.");
    }

    cachedCharacteristic = writeChar;
    return cachedCharacteristic;

  } catch (error) {
    console.error("Connection Flow Failed:", error);
    throw error;
  }
}

/**
 * 2. THE PRINT SLIP GENERATOR FUNCTION
 * This formats your React state and chunks it down into small BLE-safe payloads.
 */
export async function printShippingLabel(orderData) {
  try {
    // Connects or pulls from the live cache channel
    const characteristic = await connectBluetoothPrinter();

    // Initialize the library encoder (assumes standard 58mm width layout / 32 characters)
    let encoder = new EscPosEncoder();
    
    encoder
      .initialize()
      .align('center')
      .size('large')
      .bold(true)
      .line('POS RECEIPT')
      .size('normal')
      .bold(false)
      .line('================================')
      .align('left')
      .bold(true)
      .line('SHIPPING DETAILS:')
      .bold(false)
      .line(`NAME:    ${orderData.name || 'N/A'}`)
      .line(`PHONE:   ${orderData.phone || 'N/A'}`)
      .line(`CITY:    ${orderData.city || 'N/A'}`)
      .line(`ADDRESS: ${orderData.address || 'N/A'}`)
      .line('--------------------------------');

    // Loop through your React formData.items array dynamically
    if (orderData.items && orderData.items.length > 0) {
      encoder.bold(true).line('ITEMS ORDERED:').bold(false);
      
      orderData.items.forEach(item => {
        encoder
          .line(`${item.quantity}x ${item.name}`)
          .line(`   (${item.size || '-'} / ${item.color || '-'})`)
          .line(`   @ ${Number(item.price).toLocaleString()} Ks`);
      });
      
      encoder.line('--------------------------------');
    }

    // Print Totals Summary Block
    encoder
      .align('center')
      .bold(true)
      .line(`TOTAL AMOUNT: ${Number(orderData.total_amount).toLocaleString()} Ks`)
      .bold(false)
      .line(`Method: ${orderData.payment_method?.toUpperCase() || 'CASH'}`)
      .line(`Platform: ${orderData.platform?.toUpperCase() || 'TIKTOK'}`)
      .line('================================')
      .newline()
      .newline()
      .newline() // Feed lines so text clears physical tearing blade
      .cut();

    // Compile formatting down to raw binary byte values
    const resultBuffer = encoder.encode();

    // MTU chunking loops: Sends data in small 20-byte arrays to prevent hardware memory crash
    const CHUNK_SIZE = 20;
    for (let i = 0; i < resultBuffer.length; i += CHUNK_SIZE) {
      const slice = resultBuffer.slice(i, i + CHUNK_SIZE);
      await characteristic.writeValue(slice);
    }

    console.log("🎉 Slip sent to printer buffer successfully!");
    return true;

  } catch (error) {
    console.error("Print execution failed:", error);
    throw error;
  }
}