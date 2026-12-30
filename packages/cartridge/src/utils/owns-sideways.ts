/** Whether something between the two moves sideways by itself, such as a chart, a slider or a wide table */
export function ownsSideways(from: EventTarget | null, until: Element): boolean {
  for (
    let element = from instanceof Element ? from : null;
    element && element !== until;
    element = element.parentElement
  ) {
    const { touchAction = "", overflowX } = getComputedStyle(element);
    if (touchAction === "none") return true;
    if (touchAction.includes("pan-y") && !touchAction.includes("pan-x")) return true;
    if (
      (overflowX === "auto" || overflowX === "scroll") &&
      element.scrollWidth > element.clientWidth + 1
    )
      return true;
  }
  return false;
}
