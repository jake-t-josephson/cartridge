import { useMemo } from "react";
import { useLocale } from "react-aria-components";
import { minutesOf } from "./layout";

/** Turns "19:30" into words, the way the language does unless you say otherwise. */
export function useClock(isTwentyFourHour?: boolean) {
  const { locale } = useLocale();
  return useMemo(() => {
    const { hour12 } = new Intl.DateTimeFormat(locale, {
      hour: "numeric",
    }).resolvedOptions();
    if (isTwentyFourHour ?? hour12 === false)
      return (time: string) => {
        const at = minutesOf(time);
        const pad = (n: number) => String(n).padStart(2, "0");
        return `${pad(Math.floor(at / 60))}:${pad(at % 60)}`;
      };
    const at = (minute?: "2-digit") =>
      new Intl.DateTimeFormat(locale, {
        hour: "numeric",
        minute,
        hour12: true,
        timeZone: "UTC",
      });
    const [short, long] = [at(), at("2-digit")];
    return (time: string) => {
      const minutes = minutesOf(time);
      return (minutes % 60 ? long : short)
        .format(minutes * 60_000)
        .replace(/\u202f/g, " ");
    };
  }, [locale, isTwentyFourHour]);
}
