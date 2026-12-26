let lastClicked: string | null = null;

export function ConnectPanelEvents(
  node: HTMLElement,
  info: EventInfo) {
  dragEvent(node, info);
  clickEvents(node, info);
  preventRightClickContextMenu(node);
}

function dragEvent(node: HTMLElement, info: EventInfo) {
  node.onmousedown = e => {
    if (e.button !== 0) return;
    lastClicked = info.id;
  };

  node.onmouseup = e => {
    if (e.button !== 0) return;
    if (lastClicked == null) return;

    const old = lastClicked;
    lastClicked = null;

    if (old == info.id) return;

    info.drag?.(old, info.id);
  };
}

function clickEvents(node: HTMLElement, info: EventInfo) {
  node.onclick = _ => {
    info.leftClick?.();
  };

  node.onauxclick = (e: PointerEvent) => {
    e.preventDefault()
    switch (e.button) {
      case 1: // middle
        info.middleClick?.();
        break;
      case 2: // right click
        info.rightClick?.();
        break;
      case 3: // Mouse 4, back button
        info.backClick?.();
        break;
      case 4: // Mouse 5, forward button
        info.forwardClick?.();
        break;
    }
  };
}

function preventRightClickContextMenu(item: GlobalEventHandlers) {
  item.oncontextmenu = (event: PointerEvent) => {
    if (event.button === 2) {
      event.preventDefault()
    }
  }
}

export type EventInfo = {
  id: string,
  leftClick?: clickFunc,
  rightClick?: clickFunc,
  middleClick?: clickFunc,
  backClick?: clickFunc,
  forwardClick?: clickFunc,
  drag?: dragFunc,
}

type clickFunc = (() => void) | (() => Promise<void>)
type dragFunc =
  ((from: string, to: string) => void) |
  ((from: string, to: string) => Promise<void>)
