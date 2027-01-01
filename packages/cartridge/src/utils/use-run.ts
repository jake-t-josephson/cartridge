import { useRef, useState } from "react";

/** Runs one thing at a time and remembers whether the last one failed. `onPending` hears when it starts and ends. */
export function useRun(onPending?: (isPending: boolean) => void) {
  const [hasFailed, setFailed] = useState(false);
  const isRunning = useRef(false);

  async function run(job: () => unknown) {
    if (isRunning.current) return;
    isRunning.current = true;
    onPending?.(true);
    setFailed(false);
    try {
      await job();
    } catch (error) {
      setFailed(true);
      reportError(error);
    } finally {
      isRunning.current = false;
      onPending?.(false);
    }
  }

  return { hasFailed, run };
}
