/** A folder has a files array (including an empty array); a file does not. */
export interface FileTreeItem<T> {
  id: string;
  name: string;
  extension?: string;
  path?: string;
  files?: T[];
}

export function isFolder<T extends FileTreeItem<T>>(item: T): boolean {
  return Array.isArray(item.files);
}

export function getFileLabel<T extends FileTreeItem<T>>(item: T): string {
  return !isFolder(item) &&
    item.extension &&
    !item.name.endsWith(item.extension)
    ? `${item.name}${item.extension}`
    : item.name;
}

/** Keep matching folders intact and preserve ancestors of matching descendants. */
export function filterNodes<T extends FileTreeItem<T>>(
  nodes: T[],
  query: string
): T[] {
  const normalized = query.toLowerCase().trim();
  return nodes.flatMap((node) => {
    if (getFileLabel(node).toLowerCase().includes(normalized)) return [node];
    const files = isFolder(node)
      ? filterNodes(node.files!, normalized)
      : undefined;
    return files?.length ? [{ ...node, files }] : [];
  });
}

export function allFiles<T extends FileTreeItem<T>>(nodes: T[]): T[] {
  return nodes.flatMap((node) =>
    isFolder(node) ? allFiles(node.files!) : [node]
  );
}

export function allFolders<T extends FileTreeItem<T>>(nodes: T[]): T[] {
  return nodes.flatMap((node) =>
    isFolder(node) ? [node, ...allFolders(node.files!)] : []
  );
}
