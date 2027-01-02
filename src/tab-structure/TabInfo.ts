import * as data from './data-structure';

export interface TabInfo {
  readonly id: number;
  readonly windowId: number;
  readonly title: string;
  readonly discarded: boolean;

  readonly tab: data.Tab;
}

