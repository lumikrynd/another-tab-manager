import * as data from '../tab-structure/data-structure.ts'
import { type Action, type DragAction } from '../actions/index.ts'
import * as debug from './debug.ts'
import * as pe from './panel-events.ts'

export function generateHtml(tabs: data.TabCollection, renderInfo: RenderInfo) {
  const content = document.createElement("div");
  content.appendChild(createDebugElement(renderInfo));

  for (const tab of tabs) {
    const node = createTabElement(tab, renderInfo);
    content.appendChild(node);
  }
  return content;
}

function createTabElement(
  tab: data.Tab,
  info: RenderInfo) {
  let tabDiv = createTabHtml(tab, info)
  addTabEvents(tabDiv, tab, info)
  return tabDiv;
}

function createTabHtml(tab: data.Tab, info: RenderInfo)
  : HTMLDivElement {
  const isActive = info.activeTabs.some(id => id == tab.id);
  const node = basicDivElement("tab");

  node.appendChild(makeTitleNode(tab))
  node.appendChild(makeFavIconNode(tab))

  const tabState = getTabState(tab, isActive, info.currentWindow);
  if (tabState) {
    node.setAttribute("state", tabState);
  }

  return node
}

function makeTitleNode(tab: data.Tab) {
  const titleNode = basicDivElement("title");
  const text = createTabText(tab);
  titleNode.innerHTML = text;
  titleNode.setAttribute("title", text);
  return titleNode;
}

function makeFavIconNode(tab: data.Tab) {
  const titleNode = basicDivElement("fav-icon");

  const image = document.createElement("img");
  image.setAttribute("src", tab.favIconUrl)
  image.setAttribute("alt", "fav-icon")

  titleNode.appendChild(image)

  return titleNode;
}

function addTabEvents(tabElement: HTMLElement, tab: data.Tab, info: RenderInfo) {
  const isActive = info.activeTabs.some(id => id == tab.id);

  //func.clickActiveTab could be used instead of null
  let onclick = !isActive ? info.functionality.clickTab : null;

  pe.ConnectPanelEvents(tabElement, {
    id: `Tab_${tab.id}`,
    leftClick: () => onclick?.(tab, info),
    middleClick: () => info.functionality.middleClickTab?.(tab, info),
    drag: info.functionality.drag,
  });
}

function basicDivElement(type: string) {
  const node = document.createElement("div");
  node.classList.add(type);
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
  const title = tab.title;

  return `${title}`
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
