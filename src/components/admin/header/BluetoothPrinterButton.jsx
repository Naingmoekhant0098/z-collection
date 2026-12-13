import { useEffect, useState } from "react";
import { Bluetooth, X } from "lucide-react";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import {
  useBluetoothPrinter,
  OPEN_PRINTER_MODAL_EVENT,
} from "../../../pages/orders/hooks/useBluetoothPrinter";

export function BluetoothPrinterButton() {
  const {
    printerConnected,
    deviceName,
    isConnecting,
    connectPrinter,
    disconnectPrinter,
  } = useBluetoothPrinter();
  const [open, setOpen] = useState(false);
  // Some browsers expose `navigator.bluetooth` without requestDevice;
  // only the function guarantees the device picker can open.
  const isSupported =
    typeof navigator.bluetooth?.requestDevice === "function";
  const isSecureContext = window.isSecureContext;
  // iOS browsers (Safari, Chrome, Firefox) are all WebKit-based and
  // expose no Web Bluetooth API, so give iOS-specific guidance.
  const isIOSDevice =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // Pages (e.g. Order Detail "Bluetooth Print") can ask the header to
  // open this modal when no printer is connected yet.
  useEffect(() => {
    const openModal = () => setOpen(true);
    window.addEventListener(OPEN_PRINTER_MODAL_EVENT, openModal);
    return () => window.removeEventListener(OPEN_PRINTER_MODAL_EVENT, openModal);
  }, []);

  const handleConnect = async () => {
    if (await connectPrinter()) setOpen(false);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        title={
          printerConnected
            ? `Bluetooth printer connected${deviceName ? `: ${deviceName}` : ""}`
            : "Connect Bluetooth printer"
        }
        className="h-8 w-8 text-slate-400 hover:text-pink-600 hover:bg-pink-50 rounded-full relative"
      >
        <Bluetooth
          className={`w-4 h-4 ${printerConnected ? "text-green-600" : ""}`}
        />
        {printerConnected && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-500 rounded-full border-2 border-white dark:border-slate-950" />
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-[15px] font-normal text-slate-800">
              Bluetooth Printer
            </DialogTitle>
            <DialogDescription className="text-[11px] text-slate-400">
              Connect once here — it stays connected for Order Detail and
              Create/Edit Order printing.
            </DialogDescription>
          </DialogHeader>

          {!isSupported ? (
            <p className="text-[12px] text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2.5">
              {isIOSDevice
                ? "iOS does not support Web Bluetooth in Safari or Chrome. Please print from Chrome on Android or a computer, or open this site in the Bluefy browser app on iOS."
                : !isSecureContext
                  ? "Bluetooth printing requires a secure (HTTPS) page. Open this site via its https:// address."
                  : "This browser does not support Web Bluetooth. Please open this site in Chrome on Android (or Chrome/Edge on desktop), with Bluetooth turned on."}
            </p>
          ) : (
            <div className="flex items-center gap-3 p-3 rounded-lg border border-slate-200/70 bg-white">
              <div
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  printerConnected ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <span className="text-[12px] font-normal text-slate-700">
                Printer Status:{" "}
                {printerConnected ? "Connected" : "Disconnected"}
              </span>
              {printerConnected && deviceName && (
                <span className="text-[12px] text-slate-500 truncate">
                  • {deviceName}
                </span>
              )}
            </div>
          )}

          {isSupported && (
            <DialogFooter className="sm:justify-end gap-2">
              {printerConnected ? (
                <button
                  onClick={disconnectPrinter}
                  className="flex items-center justify-center gap-2 text-[11px] font-normal bg-rose-50 hover:bg-rose-100 text-rose-600 px-4 h-9 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="flex items-center justify-center gap-2 text-[11px] font-normal bg-pink-500 text-white px-4 h-9 rounded-lg hover:bg-pink-600 transition-colors disabled:opacity-50"
                >
                  <Bluetooth className="w-3.5 h-3.5" />
                  {isConnecting ? "Connecting..." : "Connect Printer"}
                </button>
              )}
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
