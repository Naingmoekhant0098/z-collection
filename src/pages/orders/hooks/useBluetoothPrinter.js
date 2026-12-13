import { useCallback, useEffect, useMemo, useState } from "react";
import BluetoothPrinterService from "../../../utils/BluetoothPrinterService";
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
    // Start the device request synchronously inside the click handler:
    // mobile browsers require the native picker to be invoked during
    // the user gesture, so don't await anything before calling it.
    const devicePromise = printer.requestDevice();
    setIsConnecting(true);
    try {
      const device = await devicePromise;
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
      // NotFoundError = picker closed with no device selected/found.
      // Surface it instead of failing silently (on phones this also
      // fires when the scan finds nothing, e.g. permission denied).
      if (error?.name === "NotFoundError") {
        customToast.error(
          "No Printer Found",
          "No printer was selected. Turn the printer on, keep it nearby and unpaired from other phones, then try again."
        );
      } else {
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
