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
 * Range ("multiple dates") picker.
 *
 * Styling note: this app uses react-day-picker v9, whose `classNames`
 * keys are completely different from v8 (`month_caption`, `weekday`,
 * `day_button`, `today`, `range_start/middle/end`, `chevron`).
 * The previous v8 keys (`caption`, `head_cell`, `cell`, `day_selected`,
 * `day_today`) are silently ignored in v9, so the calendar fell back to
 * shadcn defaults: near-white range band (`bg-accent`), gray corner
 * triangles on the pink start/end cells, and oversized weekday labels.
 * The classNames below use the v9 keys that `components/ui/calendar`
 * actually forwards.
 */
export function DatePickerWithRange({ date, setDate, placeholder = "Select dates" }) {
  // Two months side-by-side need ~480px; only at lg+ so the popover
  // can't overflow tablet/small-laptop viewports.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  // Center on mobile: filter triggers sit in a 2-column grid, so
  // align="start" from a right-column trigger pushed the popover
  // off-screen (Radix collision shift didn't rescue it reliably).
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [open, setOpen] = React.useState(false);

  const handleSelect = (range) => {
    setDate(range);
    // Close once the range is complete; stay open after the first click.
    if (range?.from && range?.to) setOpen(false);
  };

  // Compact trigger label, e.g. "Dec 5 – 12" within one month,
  // "Dec 28 – Jan 3" across months, "Dec 5, 2026" with only a start.
  const triggerLabel = !date?.from
    ? placeholder
    : !date.to
      ? format(date.from, "MMM d, yyyy")
      : format(date.from, "MMM") === format(date.to, "MMM") &&
          date.from.getFullYear() === date.to.getFullYear()
        ? `${format(date.from, "MMM d")} – ${format(date.to, "d")}`
        : `${format(date.from, "MMM d")} – ${format(date.to, "MMM d")}`;

  const footerLabel = !date?.from
    ? "Select a start date"
    : !date.to
      ? "Select an end date"
      : `${format(date.from, "MMM d, yyyy")} – ${format(date.to, "MMM d, yyyy")}`;

  return (
    <div className="grid gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "h-10 sm:h-9 w-full justify-start gap-1.5 rounded-lg border-slate-200 px-2.5 py-0 text-left text-[11px] font-normal shadow-none has-[>svg]:px-2.5 hover:bg-slate-50",
              !date?.from ? "text-slate-400" : "text-slate-600"
            )}
          >
            <CalendarIcon className="size-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{triggerLabel}</span>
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
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={handleSelect}
            numberOfMonths={isDesktop ? 2 : 1}
            // Bigger tap targets on small screens, compact 32px cells desktop-side.
            className="p-2 [--cell-size:2.25rem] lg:[--cell-size:2rem]"
            classNames={{
              caption_label:
                "select-none text-[11px] font-medium uppercase tracking-wide text-slate-600",
              weekday:
                "flex-1 select-none text-center text-[10px] font-normal uppercase text-slate-400",
              chevron: "size-3.5",
              day_button:
                "text-[11px] font-normal [&>span]:text-[11px] [&>span]:opacity-100 data-[range-middle=true]:bg-pink-100 data-[range-middle=true]:text-pink-700",
              range_middle: "bg-pink-100",
              range_start: "bg-transparent",
              range_end: "bg-transparent",
              outside: "text-slate-300",
              today: "text-pink-600 [&>button]:font-medium",
            }}
          />

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-3 py-2">
            <span className="truncate text-[11px] font-normal text-slate-400">
              {footerLabel}
            </span>
            {date?.from && (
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
