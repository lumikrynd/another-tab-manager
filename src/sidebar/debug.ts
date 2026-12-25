export function createDebugElement(infoText: string) {
  const debugBox = document.createElement("div");
  debugBox.innerHTML = infoText;

  debugBox.onclick = debugClick("onclick");
  debugBox.onauxclick = debugClick("onauxclick");
  debugBox.onmousedown = debugClick("onmousedown")
  debugBox.onpointerdown = debugClick("onpointerdown")
  debugBox.onmouseup = debugClick("onmouseup")
  debugBox.onpointerup = debugClick("onpointerup")

  preventRightClickContextMenu(debugBox);

  return debugBox;
}

function debugClick(name: string): (event: MouseEvent) => Promise<void> {
  return async function(event: MouseEvent) {
    event.preventDefault()
    console.log(`${name} -- button: ${event.button}, buttons: ${event.buttons}`);
  }
}

function preventRightClickContextMenu(item: GlobalEventHandlers) {
  item.oncontextmenu = (event: PointerEvent) => {
    if (event.button === 2) {
      event.preventDefault()
    }
  }
}
