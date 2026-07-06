// escpos.js
export const ESC_POS = {
    INIT: new Uint8Array([0x1B, 0x40]),               // Reset printer
    ALIGN_LEFT: new Uint8Array([0x1B, 0x61, 0x00]),   // Left alignment
    ALIGN_CENTER: new Uint8Array([0x1B, 0x61, 0x01]), // Center alignment
    FONT_LARGE: new Uint8Array([0x1D, 0x21, 0x11]),   // Double height & width
    FONT_NORMAL: new Uint8Array([0x1D, 0x21, 0x00]),  // Normal text size
    BOLD_ON: new Uint8Array([0x1B, 0x45, 0x01]),      // Bold on
    BOLD_OFF: new Uint8Array([0x1B, 0x45, 0x00]),     // Bold off
    FEED_CUT: new Uint8Array([0x1D, 0x56, 0x41, 0x03])// Feed paper and cut
  };
  
  // Helper to convert plain string to Uint8Array bytes
  export function stringToBytes(str) {
    const encoder = new TextEncoder();
    return encoder.encode(str + "\n");
  }