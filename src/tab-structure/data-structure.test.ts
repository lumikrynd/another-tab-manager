import { expect, test } from 'vitest'
import * as data from './data-structure.ts'

test('Test tab collection can enumerate after serialization', () => {
  let dummyTab: data.BrowserTabLike = createBrowserTab(3)

  let original = data.TabCollection.createFromTabs([dummyTab]);
  let serialized = original.serialize();
  let remade = data.TabCollection.fromSerialized(serialized);

  expect(remade).toStrictEqual(original)
})


function createBrowserTab(
  id: number,
  title = "",
  windowId = 1,
  discarded = false)
  : data.BrowserTabLike {
  return {
    id: id,
    title: title,
    windowId: windowId,
    discarded: discarded,
  };
}
