import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input that auto-expands its width based on text content.
 * Uses a hidden span to measure text width.
 */
const AutoExpandInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input"> & { minWidth?: number }
>(({ className, value, minWidth = 80, style, ...props }, ref) => {
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const [width, setWidth] = React.useState(minWidth);

  React.useEffect(() => {
    if (measureRef.current) {
      const measured = measureRef.current.scrollWidth + 16; // 16px padding
      setWidth(Math.max(minWidth, Math.min(measured, 400)));
    }
  }, [value, minWidth]);

  return (
    <div className="relative inline-flex">
      <span
        ref={measureRef}
        className="absolute invisible whitespace-pre text-sm"
        style={{ font: "inherit" }}
      >
        {value || props.placeholder || ""}
      </span>
      <input
        ref={ref}
        value={value}
        className={cn(
          "flex h-10 rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm transition-[width] duration-150",
          className
        )}
        style={{ ...style, width: `${width}px` }}
        {...props}
      />
    </div>
  );
});

AutoExpandInput.displayName = "AutoExpandInput";
export { AutoExpandInput };
