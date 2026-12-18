import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FileTree } from '../FileTree';

type Item = { id: string; name: string; files?: Item[] };
const items: Item[] = [
  {
    id: 'folder',
    name: 'Holocrons',
    files: [{ id: 'file', name: 'Jedi code' }],
  },
];
const tree = (expanded: boolean) =>
  React.createElement(FileTree<Item>, {
    items,
    isExpanded: () => expanded,
    exitDurationMs: 500,
    renderRow: ({ item }) => React.createElement('button', null, item.name),
  });
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
describe('file tree exit animation', () => {
  it('retains the branch while retracting, then removes it', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(tree(true));
    rerender(tree(false));
    expect(
      container.querySelector('li')?.classList.contains('file-tree-closing')
    ).toBe(true);
    expect(screen.getByText('Jedi code')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Jedi code' })).toBeNull();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.queryByText('Jedi code')).toBeNull();
    expect(
      container.querySelector('li')?.classList.contains('file-tree-closing')
    ).toBe(false);
  });
  it('cancels pending removal when reopened mid-retraction', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(tree(true));
    rerender(tree(false));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender(tree(true));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByRole('button', { name: 'Jedi code' })).toBeTruthy();
    expect(
      container.querySelector('li')?.classList.contains('file-tree-closing')
    ).toBe(false);
  });
  it('closes immediately when reduced motion is preferred', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }))
    );
    const { rerender } = render(tree(true));
    rerender(tree(false));
    expect(screen.queryByText('Jedi code')).toBeNull();
  });
});
