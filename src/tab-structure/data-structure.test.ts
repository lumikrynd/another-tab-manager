import { expect, test } from 'vitest'
import * as data from './data-structure.ts'

test('Test tab collection can enumerate after serialization', () => {
  let dummyTab: data.BrowserTabLike = createBrowserTab(3)

  let original = data.TabCollection.createFromTabs([dummyTab]);
  let serialized = original.serialize();
  let remade = data.TabCollection.fromSerialized(serialized);

  expect(remade).toStrictEqual(original)
})

test('delete', () => {
  let structure = createTabCollection(1, 2, 3, 4)
  structure.remove(3);

  let expected = createTabCollection(1, 2, 4)
  expect(structure).toStrictEqual(expected);
})

test('update', () => {
  let rawTabs = [
    createBrowserTab(1, "1"),
    createBrowserTab(2, "2"),
    createBrowserTab(3, "3"),
    createBrowserTab(4, "4"),
  ];

  let structure = data.TabCollection.createFromTabs(rawTabs);

  let change = createBrowserTab(3, "updated");
  rawTabs[2] = change;
  let expected = data.TabCollection.createFromTabs(rawTabs)

  expect(structure).not.toStrictEqual(expected);

  structure.updateTab(change)
  expect(structure).toStrictEqual(expected);
})

test('move down', () => {
  let structure = createTabCollection(1, 2, 3, 4)
  structure.move(1, 3);

  let expected = createTabCollection(1, 3, 2, 4)
  expect(structure).toStrictEqual(expected);
})

test('move up', () => {
  let structure = createTabCollection(1, 2, 3, 4)
  structure.move(2, 0);

  let expected = createTabCollection(3, 1, 2, 4)
  expect(structure).toStrictEqual(expected);
})

function createTabCollection(...ids: number[]): data.TabCollection {
  let tabs = ids.map(id => createBrowserTab(id))
  return data.TabCollection.createFromTabs(tabs)
}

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
