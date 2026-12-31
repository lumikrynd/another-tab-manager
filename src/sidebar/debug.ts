import * as pe from "./panel-events.ts";

let debugId: number = 1;

export function createDebugElement(infoText: string) {
  const debugBox = document.createElement("div");
  debugBox.classList.add("debug")
  debugBox.innerHTML = infoText;

  let eventInfo: pe.EventInfo = {
    id: `Debug_${debugId++}`,
    leftClick: () => console.log("Left click"),
    rightClick: () => console.log("right click"),
    middleClick: () => console.log("middle click"),
    backClick: () => console.log("back click"),
    forwardClick: () => console.log("forward click"),
    drag: ((a, b) => console.log(`My drag event: ${a} -> ${b}`))
  }
  pe.ConnectPanelEvents(debugBox, eventInfo);

  return debugBox;
}
