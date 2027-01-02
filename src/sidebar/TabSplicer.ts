import type { Browser } from '@wxt-dev/browser';
import * as data from '../tab-structure/data-structure';
import * as pl from './panel-logic';

export class TabSplicer implements Iterable<pl.TabInfo> {
  private structure: data.TabCollection;
  private tabs: Browser.tabs.Tab[];

  constructor(structure: data.TabCollection, tabs: Browser.tabs.Tab[]) {
    this.structure = structure;
    this.tabs = tabs;
  }

  *[Symbol.iterator](): Generator<pl.TabInfo, any, any> {
    for (const t of this.structure) {
      yield {
        tab: t,
      }
    }
  }
}

