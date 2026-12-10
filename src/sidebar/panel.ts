import * as constants from '../constants.ts'
import * as data from '../tab-structure/data-structure.ts'

const mainWindow = await getMainWindow();
const currentWindow = await getCurrentWindow();
const contentBox = getContentBox()

updateContent();

browser.tabs.onUpdated.addListener(updateContent);
browser.tabs.onRemoved.addListener(updateContent);
browser.tabs.onCreated.addListener(updateContent);
browser.tabs.onMoved.addListener(updateContent);
browser.tabs.onActivated.addListener(updateContent);


async function updateContent() {
  const [tabs, window] = await Promise.all([
    getTabs(),
    browser.windows.getCurrent(),
  ]);

  contentBox.innerHTML = '';

  const test = basicDivElement(`Base page: ${mainWindow}, this: ${window.id ?? -1}`);
  contentBox.appendChild(test)

  for (const tab of tabs) {
    const node = createTabElement(tab, window);
    contentBox.appendChild(node)
  }
}

async function getTabs(): Promise<data.TabCollection> {
    let raw = await browser.tabs.query({});
    return data.TabCollection.createFromTabs(raw);
}

function basicDivElement(text: string) {
  const node = document.createElement("div");
  node.innerHTML = text;
  node.setAttribute("title", text)
  return node;
}

function createTabElement(
  tab: data.Tab,
  window: browser.windows.Window) {
  const text = createTabText(tab);
  const node = basicDivElement(text);

  const tabState = getTabState(tab, window);
  if (tabState) {
    node.setAttribute("state", tabState);
  }

  if (!tab.active) {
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
  const old = (await browser.tabs.query({ windowId: currentWindow, active: true }))[0].id!;
  browser.tabs.move(tab.id, { index: -1, windowId: currentWindow })
  browser.tabs.move(old, { index: -1, windowId: mainWindow })
}

function getTabState(tab: data.Tab, window: browser.windows.Window) {
  if (tab.active) {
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
