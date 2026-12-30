import { useSyncExternalStore } from "react";

const never = () => () => undefined;

/** False on a server and while its page wakes up, so both show the same. */
export const useIsBrowser = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
