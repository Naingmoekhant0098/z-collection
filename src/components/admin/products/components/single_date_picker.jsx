import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * Single-date picker — same v9 styling treatment as the range picker
 * in ./date_picker (see the note there about dead v8 classNames keys).
 */
export function SingleDatePicker({ date, setDate, placeholder = "Delivered Date" }) {
  const [open, setOpen] = React.useState(false);
  // Center on mobile: filter triggers sit in a 2-column grid, so
  // align="start" from a right-column trigger pushed the popover
  // off-screen (Radix collision shift didn't rescue it reliably).
  const isMobile = useMediaQuery("(max-width: 767px)");

  const handleSelect = (day) => {
    setDate(day);
    if (day) setOpen(false);
  };

  return (
    <div className="grid gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "h-10 sm:h-9 w-full justify-start gap-1.5 rounded-lg border-slate-200 px-2.5 py-0 text-left text-[11px] font-normal shadow-none has-[>svg]:px-2.5 hover:bg-slate-50",
              !date ? "text-slate-400" : "text-slate-600"
            )}
          >
            <CalendarIcon className="size-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {date ? format(date, "MMM d, yyyy") : placeholder}
            </span>
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-auto max-w-[calc(100vw_-_1rem)] rounded-xl border-slate-200/70 p-0 shadow-lg"
          align={isMobile ? "center" : "start"}
          avoidCollisions
          sideOffset={6}
          collisionPadding={8}
        >
          <Calendar
            initialFocus
            mode="single"
            defaultMonth={date}
            selected={date}
            onSelect={handleSelect}
            numberOfMonths={1}
            // Bigger tap targets on small screens, compact 32px cells desktop-side.
            className="p-2 [--cell-size:2.25rem] lg:[--cell-size:2rem]"
            classNames={{
              caption_label:
                "select-none text-[11px] font-medium uppercase tracking-wide text-slate-600",
              weekday:
                "flex-1 select-none text-center text-[10px] font-normal uppercase text-slate-400",
              chevron: "size-3.5",
              day_button:
                "text-[11px] font-normal [&>span]:text-[11px] [&>span]:opacity-100",
              outside: "text-slate-300",
              today: "text-pink-600 [&>button]:font-medium",
            }}
          />

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-3 py-2">
            <span className="truncate text-[11px] font-normal text-slate-400">
              {date ? format(date, "EEEE, MMM d, yyyy") : placeholder}
            </span>
            {date && (
              <button
                type="button"
                onClick={() => setDate(undefined)}
                className="shrink-0 text-[11px] font-normal text-pink-600 transition-colors hover:text-pink-700 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
