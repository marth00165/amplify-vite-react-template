import { describe, expect, it } from 'vitest';
import {
  allFiles,
  allFolders,
  FileTreeItem,
  filterNodes,
  getFileLabel,
  isFolder,
} from '../fileTree';
interface Node extends FileTreeItem<Node> {
  content?: string;
}
describe('file tree utilities', () => {
  it('labels files once and leaves folder names alone', () => {
    expect(getFileLabel({ id: 'a', name: 'holocron', extension: '.md' })).toBe(
      'holocron.md'
    );
    expect(
      getFileLabel({ id: 'b', name: 'holocron.md', extension: '.md' })
    ).toBe('holocron.md');
    const folder: Node = { id: 'c', name: 'jedi', extension: '.md', files: [] };
    expect(isFolder(folder)).toBe(true);
    expect(getFileLabel(folder)).toBe('jedi');
    expect(allFiles([folder])).toEqual([]);
  });
  it('preserves matching descendants, their metadata and ancestors without mutating the source', () => {
    const target: Node = {
      id: 'target',
      name: 'kyber',
      extension: '.json',
      content: 'Ilum',
    };
    const tree: Node[] = [
      {
        id: 'order',
        name: 'jedi',
        files: [
          {
            id: 'vault',
            name: 'vault',
            files: [target, { id: 'other', name: 'code' }],
          },
        ],
      },
    ];
    expect(allFolders(tree).map((node) => node.id)).toEqual(['order', 'vault']);
    const filtered = filterNodes(tree, ' KYBER ');
    expect(allFiles(filtered)).toEqual([target]);
    expect(filtered[0].files?.[0].id).toBe('vault');
    expect(allFiles(tree)).toHaveLength(2);
    expect(filterNodes(tree, 'JEDI')).toEqual(tree);
    expect(filterNodes(tree, 'missing')).toEqual([]);
  });
});
