import type { VNode } from 'vue'

/** A file in the `::code-steps` panel, as it stands at one step. */
export interface StepFile {
  path: string
  /** The rendered code block (ProsePre) holding the file's content at this step. */
  vnode: VNode
  /** Set when the step created or changed the file. */
  status?: 'new' | 'changed'
  /** Lines (0-based) the step changed; empty for new and untouched files. */
  changed: number[]
}

const lines = (code: string) => code.replace(/\n$/, '').split('\n')

/** Lines of `after` that aren't part of the longest common subsequence with `before`. */
export function changedLines(before: string, after: string): number[] {
  const a = lines(before)
  const b = lines(after)
  const w = b.length + 1
  // ponytail: O(n·m) table, fine for guide-sized files (a few hundred lines).
  const lcs = new Int32Array((a.length + 1) * w)
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i * w + j] = a[i] === b[j] ? lcs[(i + 1) * w + j + 1]! + 1 : Math.max(lcs[(i + 1) * w + j]!, lcs[i * w + j + 1]!)
    }
  }
  const changed: number[] = []
  let i = 0
  let j = 0
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) {
      i++
      j++
    }
    else if (i < a.length && lcs[(i + 1) * w + j]! >= lcs[i * w + j + 1]!) {
      i++
    }
    else {
      changed.push(j++)
    }
  }
  return changed
}

export interface FileRow {
  key: string
  name: string
  depth: number
  file?: StepFile
}

/** The files as an indented tree, folders first, each level sorted by name. */
export function fileRows(files: StepFile[]): FileRow[] {
  interface Node { name: string, path: string, file?: StepFile, children: Map<string, Node> }
  const root: Node = { name: '', path: '', children: new Map() }
  for (const file of files) {
    let node = root
    for (const part of file.path.split('/')) {
      const path = node.path ? `${node.path}/${part}` : part
      if (!node.children.has(part)) node.children.set(part, { name: part, path, children: new Map() })
      node = node.children.get(part)!
    }
    node.file = file
  }
  const rows: FileRow[] = []
  const walk = (node: Node, depth: number) => {
    const children = [...node.children.values()].sort((x, y) => Number(!!x.file) - Number(!!y.file) || x.name.localeCompare(y.name))
    for (const child of children) {
      rows.push({ key: child.path, name: child.name, depth, file: child.file })
      walk(child, depth + 1)
    }
  }
  walk(root, 0)
  return rows
}
