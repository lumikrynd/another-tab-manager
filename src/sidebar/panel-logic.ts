import * as data from '../tab-structure/data-structure.ts'
import { type Action } from '../actions/index.ts'
import * as debug from './debug.ts'

export function generateHtml(tabs: data.TabCollection, renderInfo: RenderInfo) {
  const content = document.createElement("div");
  const debugBox = createDebugElement(renderInfo);
  content.appendChild(debugBox);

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

  if (!isActive) { //TODO: IsActive should be injected in some way too... or have a separate action for active tabs
    node.addEventListener("click", async _ => {
      await (info.functionality.clickTab ?? empty)(tab, info)
    })
  }

  node.onauxclick = async (event) => {
    event.preventDefault();

    switch (event.button) {
      case 0:
        break;
      case 1:
        await (info.functionality.middleClickTab ?? empty)(tab, info)
        break;
    }
  }

  node.oncontextmenu = (e) => {
    e.preventDefault();
  };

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
}

const empty = () => Promise.resolve()

function createDebugElement(renderInfo: RenderInfo) {
  const infoText = `Base page: ${renderInfo.mainWindow}, this: ${renderInfo.currentWindow}`;
  return debug.createDebugElement(infoText);
}
