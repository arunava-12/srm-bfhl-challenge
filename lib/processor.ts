type Hierarchy = {
  root: string;
  tree: any;
  depth?: number;
  has_cycle?: true;
};

export function processData(data: string[]) {
  const invalid_entries: string[] = [];
  const duplicate_edges: string[] = [];

  const edgeSet = new Set<string>();
  const childAssigned = new Set<string>();

  const graph = new Map<string, string[]>();
  const indegree = new Map<string, number>();
  const allNodes = new Set<string>();

  for (let raw of data) {
    const item = raw.trim();

    if (!/^[A-Z]->[A-Z]$/.test(item)) {
      invalid_entries.push(raw);
      continue;
    }

    const [parent, child] = item.split("->");

    if (parent === child) {
      invalid_entries.push(raw);
      continue;
    }

    if (edgeSet.has(item)) {
      if (!duplicate_edges.includes(item)) {
        duplicate_edges.push(item);
      }
      continue;
    }

    edgeSet.add(item);

    if (childAssigned.has(child)) continue;
    childAssigned.add(child);

    if (!graph.has(parent)) graph.set(parent, []);
    graph.get(parent)!.push(child);

    allNodes.add(parent);
    allNodes.add(child);

    indegree.set(child, (indegree.get(child) || 0) + 1);
    if (!indegree.has(parent)) indegree.set(parent, 0);
  }

  const visited = new Set<string>();
  const hierarchies: Hierarchy[] = [];

  const roots = [...allNodes].filter((n) => (indegree.get(n) || 0) === 0).sort();

  function buildTree(node: string, path: Set<string>): any {
    if (path.has(node)) return null;
    path.add(node);

    const children = graph.get(node) || [];
    const obj: any = {};

    for (const child of children) {
      const subtree = buildTree(child, new Set(path));
      if (subtree === null) return null;
      obj[child] = subtree[child];
    }

    return { [node]: obj };
  }

  function calcDepth(obj: any): number {
    const key = Object.keys(obj)[0];
    const children = obj[key];

    if (!children || Object.keys(children).length === 0) return 1;

    let max = 0;
    for (const child in children) {
      max = Math.max(max, calcDepth({ [child]: children[child] }));
    }

    return 1 + max;
  }

  for (const root of roots) {
    if (visited.has(root)) continue;

    const tree = buildTree(root, new Set());

    const nodesInTree = JSON.stringify(tree);
    allNodes.forEach((n) => {
      if (nodesInTree.includes(`"${n}"`)) visited.add(n);
    });

    if (tree === null) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
      });
    } else {
      hierarchies.push({
        root,
        tree,
        depth: calcDepth(tree),
      });
    }
  }

  // Remaining cyclic groups — group nodes into SCCs
  const remainingNodes = [...allNodes].filter((n) => !visited.has(n)).sort();
  const remainingSet = new Set(remainingNodes);

  function reachableFrom(start: string, nodeSet: Set<string>): Set<string> {
    const reachable = new Set<string>();
    const stack = [start];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (reachable.has(curr)) continue;
      reachable.add(curr);
      for (const next of graph.get(curr) || []) {
        if (nodeSet.has(next) && !reachable.has(next)) stack.push(next);
      }
    }
    return reachable;
  }

  const sccVisited = new Set<string>();

  for (const node of remainingNodes) {
    if (sccVisited.has(node)) continue;

    const forwardReach = reachableFrom(node, remainingSet);
    const sccNodes: string[] = [];

    for (const other of remainingNodes) {
      if (forwardReach.has(other)) {
        const backReach = reachableFrom(other, remainingSet);
        if (backReach.has(node)) sccNodes.push(other);
      }
    }

    if (sccNodes.length === 0) sccNodes.push(node);
    sccNodes.forEach((n) => sccVisited.add(n));

    hierarchies.push({
      root: sccNodes[0], // sccNodes is already sorted (remainingNodes is sorted)
      tree: {},
      has_cycle: true,
    });
  }

  const trees = hierarchies.filter((h) => !h.has_cycle);
  const cycles = hierarchies.filter((h) => h.has_cycle);

  let largest_tree_root = "";

  if (trees.length > 0) {
    trees.sort((a, b) => {
      if ((b.depth || 0) !== (a.depth || 0)) {
        return (b.depth || 0) - (a.depth || 0);
      }
      return a.root.localeCompare(b.root);
    });

    largest_tree_root = trees[0].root;
  }

  return {
    user_id: "arunavamondal_12022004",
    email_id: "arunavacr7@gmail.com",
    college_roll_number: "RA2311003010858",
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees: trees.length,
      total_cycles: cycles.length,
      largest_tree_root,
    },
  };
}
