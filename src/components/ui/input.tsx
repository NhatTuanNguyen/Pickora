import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export function Input({className,...props}:ComponentProps<"input">){
  return <input className={cn("w-full min-h-11 rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink placeholder:text-subtle focus-visible:outline-2 focus-visible:outline-accent",className)} {...props}/>;
}
