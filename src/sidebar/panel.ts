import * as constants from '../constants.ts'
import * as data from '../tab-structure/data-structure.ts'
import * as logic from '../tab-structure/logic.ts'

const mainWindow = await getMainWindow();
const currentWindow = await getCurrentWindow();
const contentBox = getContentBox()

logic.registerRender(renderTabs)

await renderTabs();

async function renderTabs() {
  const [tabs, window, activeTabs] = await Promise.all([
    getTabs(),
    browser.windows.getCurrent(),
    getActive(),
  ]);

  contentBox.innerHTML = '';

  const test = basicDivElement(`Base page: ${mainWindow}, this: ${window.id ?? -1}`);
  contentBox.appendChild(test)

  for (const tab of tabs) {
    const isActive = activeTabs.some(id => id == tab.id);
    const node = createTabElement(tab, isActive, window);
    contentBox.appendChild(node)
  }
}

async function getActive(): Promise<number[]> {
  return browser.tabs.query({ active: true }).then(
    tabs => tabs
      .map(t => t.id)
      .filter(x => x != null)
  )
}

async function getTabs(): Promise<data.TabCollection> {
  return logic.getTabs()
    .then(
      x => x,
      e => {
        console.log(e);
        return data.TabCollection.createEmpty()
      }
    )
}

function basicDivElement(text: string) {
  const node = document.createElement("div");
  node.innerHTML = text;
  node.setAttribute("title", text)
  return node;
}

function createTabElement(
  tab: data.Tab,
  isActive: boolean,
  window: browser.windows.Window) {
  const text = createTabText(tab);
  const node = basicDivElement(text);

  const tabState = getTabState(tab, isActive, window);
  if (tabState) {
    node.setAttribute("state", tabState);
  }

  if (!isActive) {
    node.addEventListener("click", async _ => {
      await makeTabActive(tab)
    })
  }
  return node;
}

/** Make tab active in the current window */
async function makeTabActive(tab: data.Tab) {
  if (tab.windowId == currentWindow) {
    browser.tabs.update(tab.id, { active: true })
    return
  }

  // probably better to use the method I added in background.ts
  // (for keeping inactive tabs in the main window)
  const old = (await browser.tabs.query({ windowId: currentWindow, active: true }))[0].id!;
  browser.tabs.move(tab.id, { index: -1, windowId: currentWindow })
  browser.tabs.move(old, { index: -1, windowId: mainWindow })
}

function getTabState(
  tab: data.Tab,
  isActive: boolean,
  window: browser.windows.Window) {
  if (isActive) {
    return (tab.windowId == window.id) ? "current" : "other";
  }
  return tab.discarded ? null : "loaded";
}

function getContentBox(): Element {
  const x = document.querySelector("#content");
  if (x == null)
    throw new Error('no content box???')
  return x
}

function createTabText(tab: data.Tab): string {
  const id = tab.id.toString();
  const title = tab.title;
  const window = tab.windowId;

  return `${id} (${window}) - "${title}"`
}

function getMainWindow(): Promise<number> {
  const response = browser.runtime
    .sendMessage(constants.mainMessage)
    .then((a) => a as number)
    .catch((_) => {
      throw Error("Failed to retrieve main window id")
    });

  return response;
}

async function getCurrentWindow(): Promise<number | undefined> {
  let window = await browser.windows.getCurrent()
  return window.id;
}
