import type { TimerScheduler } from "./alert-controller";

/** Real clock (monotonic `performance.now`) and Node timers behind numeric handles. */
export function createSystemScheduler(): TimerScheduler {
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  let nextHandle = 1;

  return {
    now: () => performance.now(),
    schedule: (callback, delayMs) => {
      const handle = nextHandle++;
      timers.set(
        handle,
        setTimeout(() => {
          timers.delete(handle);
          callback();
        }, delayMs),
      );
      return handle;
    },
    cancel: (handle) => {
      clearTimeout(timers.get(handle));
      timers.delete(handle);
    },
  };
}
