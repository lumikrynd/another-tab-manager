import { expect, test } from 'vitest'
import * as data from './data-structure.ts'

test('Test tab collection can enumerate after serialization', () => {
  let dummyTab: data.BrowserTabLike = {
    id: 42,
    title: "",
    windowId: 1,
    active: false,
    discarded: false,
  }

  let original = data.TabCollection.createFromTabs([dummyTab]);
  let serialized = original.serialize();
  let remade = data.TabCollection.fromSerialized(serialized);

  expect(remade).toStrictEqual(original)
})
