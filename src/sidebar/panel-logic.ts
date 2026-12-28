import * as data from '../tab-structure/data-structure.ts'
import { type Action, type DragAction } from '../actions/index.ts'
import * as debug from './debug.ts'
import * as pe from './panel-events.ts'

export function generateHtml(tabs: data.TabCollection, renderInfo: RenderInfo) {
  const content = document.createElement("div");
  content.appendChild(createDebugElement(renderInfo));
  content.appendChild(createDebugElement(renderInfo));

  for (const tab of tabs) {
    const node = createTabElement(tab, renderInfo);
    content.appendChild(node);
  }
  return content;
}

function basicDivElement(text: string) {
  const node = document.createElement("div");
  node.innerHTML = text;
  node.setAttribute("title", text)
  return node;
}

function createTabElement(
  tab: data.Tab,
  info: RenderInfo) {
  const isActive = info.activeTabs.some(id => id == tab.id);
  const text = createTabText(tab);
  const node = basicDivElement(text);

  const tabState = getTabState(tab, isActive, info.currentWindow);
  if (tabState) {
    node.setAttribute("state", tabState);
  }

  //func.clickActiveTab could be used instead of null
  let onclick = !isActive ? info.functionality.clickTab : null;

  pe.ConnectPanelEvents(node, {
    id: `Tab_${tab.id}`,
    leftClick: () => onclick?.(tab, info),
    middleClick: () => info.functionality.middleClickTab?.(tab, info),
    drag: info.functionality.drag,
  });

  return node;
}

function getTabState(
  tab: data.Tab,
  isActive: boolean,
  currentWindow: number) {
  if (isActive) {
    return (tab.windowId == currentWindow) ? "current" : "other";
  }
  return tab.discarded ? null : "loaded";
}

function createTabText(tab: data.Tab): string {
  const id = tab.id.toString();
  const title = tab.title;
  const window = tab.windowId;

  return `${id} (${window}) - "${title}"`
}

export interface RenderInfo {
  activeTabs: number[],
  mainWindow: number,
  currentWindow: number,
  functionality: functionBinding,
};

export class functionBinding {
  clickTab?: Action;
  middleClickTab?: Action;
  drag?: DragAction;
}

function createDebugElement(renderInfo: RenderInfo) {
  const infoText = `Base page: ${renderInfo.mainWindow}, this: ${renderInfo.currentWindow}`;
  return debug.createDebugElement(infoText);
}
