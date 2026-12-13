import { useCallback, useEffect, useMemo, useState } from "react";
import BluetoothPrinterService from "../services/BluetoothPrinterService";
import customToast from "../../../components/customToast";

// Header Bluetooth button listens for this to open its connect modal,
// e.g. when "Bluetooth Print" is clicked while no printer is connected.
export const OPEN_PRINTER_MODAL_EVENT = "zcollection:open-bluetooth-printer";

export function openBluetoothPrinterModal() {
  window.dispatchEvent(new CustomEvent(OPEN_PRINTER_MODAL_EVENT));
}

export function useBluetoothPrinter() {
  const printer = useMemo(() => BluetoothPrinterService.getInstance(), []);
  const [printerConnected, setPrinterConnected] = useState(
    printer.isPrinterConnected()
  );
  const [deviceName, setDeviceName] = useState(printer.getDeviceName());
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const sync = () => {
      setPrinterConnected(printer.isPrinterConnected());
      setDeviceName(printer.getDeviceName());
    };
    sync();
    return printer.subscribe(sync);
  }, [printer]);

  const connectPrinter = useCallback(async () => {
    setIsConnecting(true);
    try {
      const device = await printer.requestDevice();
      if (device) {
        await printer.connectToDevice(device);
        customToast.success(
          "Connected",
          `Connected to ${device.name || "Printer"}`
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error("Printer connection error:", error);
      // NotFoundError = user closed the browser's device picker; not a failure.
      if (error?.name !== "NotFoundError") {
        customToast.error("Connection Failed", error.message);
      }
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, [printer]);

  const disconnectPrinter = useCallback(() => {
    printer.disconnect();
    customToast.error("Disconnected", "Printer disconnected");
  }, [printer]);

  return {
    printer,
    printerConnected,
    deviceName,
    isConnecting,
    connectPrinter,
    disconnectPrinter,
  };
}
