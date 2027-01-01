import { useMemo } from "react";
import { useLocale } from "react-aria-components";
import { minutesOf, pad } from "./layout";

/** Turns "19:30" into words, the way the language does unless you say otherwise. */
export function useClock(hourCycle?: 12 | 24) {
  const { locale } = useLocale();
  return useMemo(() => {
    const { hour12 } = new Intl.DateTimeFormat(locale, {
      hour: "numeric",
    }).resolvedOptions();
    if (hourCycle ? hourCycle === 24 : hour12 === false)
      return (time: string) => {
        const at = minutesOf(time);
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
        .format(new Date(minutes * 60_000))
        .replace(/\u202f/g, " ");
    };
  }, [locale, hourCycle]);
}
