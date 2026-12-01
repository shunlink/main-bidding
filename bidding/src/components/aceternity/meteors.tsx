import { cn } from "@/lib/utils";

/**
 * Aceternity UI "Meteors". Positions are derived from the index (not Math.random)
 * so server and client markup match.
 */
export function Meteors({
  number = 18,
  className,
}: {
  number?: number;
  className?: string;
}) {
  return (
    <>
      {Array.from({ length: number }, (_, idx) => {
        const left = ((idx * 137) % 100) - 10;
        const delay = ((idx * 53) % 70) / 10;
        const duration = 4 + ((idx * 29) % 60) / 10;
        return (
          <span
            key={idx}
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-0 size-0.5 rotate-[215deg] animate-meteor rounded-full bg-brand shadow-[0_0_0_1px_#ffffff10]",
              "before:absolute before:top-1/2 before:h-px before:w-[60px] before:-translate-y-1/2 before:bg-gradient-to-r before:from-brand before:to-transparent before:content-['']",
              className,
            )}
            style={{
              left: `${left}%`,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          />
        );
      })}
    </>
  );
}
