import { assert } from "../Utility";

export class TabCollection implements Iterable<Tab> {
  private inner: Tab[];

  private constructor() {
    this.inner = [];
  }

  static createEmpty(): TabCollection {
    return new TabCollection();
  }

  static createFromTabs(tabs: BrowserTabLike[]): TabCollection {
    let c = new TabCollection();
    for (const tab of tabs) {
      c.Append(tab)
    }
    return c;
  }

  static fromSerialized(serialized: string): TabCollection {
    let temp = JSON.parse(serialized);
    let rawTabs = temp.inner as BrowserTabLike[]
    return this.createFromTabs(rawTabs);
  }

  serialize(): string {
    return JSON.stringify(this);
  }

  Append(tab: BrowserTabLike): void {
    let t = new Tab(tab);
    this.inner.push(t);
  }

  remove(tabId: number) {
    let index = this.getIndex(tabId);
    this.inner.splice(index, 1);
  }

  updateTab(tab: BrowserTabLike) {
    let t = new Tab(tab);
    let index = this.getIndex(t.id);
    // might want to copy over info from the old tab in the future.
    this.inner.splice(index, 1, t)
  }

  /**Move item from one index to another
  * */
  move(from: number, to: number) {
    assert(from >= 0, "move, invalid from");
    assert(to >= 0, "move, invalid to");

    let item = this.inner[from];
    if (from < to) {
      this.inner.splice(from, 1);
      this.inner.splice(to, 0, item);
    }
    else {
      this.inner.splice(from, 1)
      this.inner.splice(to, 0, item)
    }
  }

  *[Symbol.iterator](): Generator<Tab> {
    for (const tab of this.inner) {
      yield tab;
    }
  }

  getIndex(id: number): number {
    let index = this.inner.findIndex((tab) => tab.id == id);
    assert(index >= 0, "invalid index")
    return index;
  }
}

export class Tab {
  id: number;
  title: string;
  windowId: number;
  discarded: boolean;
  favIconUrl: string;

  constructor(tab: BrowserTabLike) {
    assert(tab.id != null, "Tab constructor: missing id")
    assert(tab.title != null, "Tab constructor: missing title")
    assert(tab.windowId != null, "Tab constructor: missing window id")
    assert(tab.favIconUrl != null, "Tab constructor: missing favIconUrl")

    this.id = tab.id;
    this.title = tab.title;
    this.windowId = tab.windowId;
    this.discarded = tab.discarded ?? true;
    this.favIconUrl = tab.favIconUrl;
  }
}


/** Interface to avoid dependency to the actual browser tab */
export interface BrowserTabLike {
  id?: number | undefined;
  title?: string | undefined;
  windowId?: number | undefined;
  discarded?: boolean | undefined;
  favIconUrl?: string | undefined;
}
