import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { FileTreeItem, getFileLabel, isFolder } from '../utils/fileTree';

type RowState<T> = {
  item: T;
  depth: number;
  isFolder: boolean;
  expanded: boolean;
  closing: boolean;
  label: string;
};
type FileTreeProps<T extends FileTreeItem<T>> = {
  items: T[];
  isExpanded: (item: T) => boolean;
  renderRow: (state: RowState<T>) => ReactNode;
  listClassName?: string;
  branchClassName?: string;
  exitDurationMs?: number;
};

/** Recursive FileNode/FileTree traversal, with stable IDs as React keys. */
function FileNode<T extends FileTreeItem<T>>({
  item,
  depth,
  ...props
}: Omit<FileTreeProps<T>, 'items'> & { item: T; depth: number }) {
  const folder = isFolder(item);
  const expanded = folder && props.isExpanded(item);
  const [retained, setRetained] = useState(expanded);
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const exitDuration = reduceMotion ? 0 : props.exitDurationMs ?? 0;
  const closing = !expanded && retained && exitDuration > 0;
  useEffect(() => {
    if (expanded) {
      setRetained(true);
      return;
    }
    if (!exitDuration) {
      setRetained(false);
      return;
    }
    const timer = setTimeout(() => setRetained(false), exitDuration);
    return () => clearTimeout(timer);
  }, [expanded, exitDuration]);
  return (
    <li
      className={
        [
          expanded || closing ? 'file-tree-expanded' : '',
          closing ? 'file-tree-closing' : '',
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
      style={{ '--tree-depth': depth } as CSSProperties}
    >
      {props.renderRow({
        item,
        depth,
        isFolder: folder,
        expanded,
        closing,
        label: getFileLabel(item),
      })}
      {(expanded || closing) && (
        <div
          className={props.branchClassName}
          aria-hidden={closing || undefined}
          {...(closing ? { inert: '' } : {})}
        >
          <FileTree {...props} items={item.files!} depth={depth + 1} />
        </div>
      )}
    </li>
  );
}

export function FileTree<T extends FileTreeItem<T>>({
  items,
  depth = 0,
  ...props
}: FileTreeProps<T> & { depth?: number }) {
  return (
    <ul className={props.listClassName}>
      {items.map((item) => (
        <FileNode key={item.id} item={item} depth={depth} {...props} />
      ))}
    </ul>
  );
}
