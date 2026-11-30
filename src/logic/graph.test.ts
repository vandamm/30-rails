import { expect, it } from "vite-plus/test";
import Node from "./node";
import { Matrix } from "./matrix";
import { buildGraph, findNode, findRoutes } from "./graph";
import { getNodes } from "./tile";

type NodeCoordinates = [number, number];

it("flattens all nodes into single graph", () => {
  const graph = buildGraph([
    [matrix("A", [1, 0], [1, 2], [2, 1]), matrix("B", [1, 2], [2, 1])]
  ]);

  expect(graph.length).toEqual(5);
});

it("replaces nodes in overlapping positions", () => {
  const graph = buildGraph([
    [matrix("A"), matrix("B", [2, 1])],
    [
      matrix("C", [1, 2]),
      matrix("D", [0, 1], [1, 0], [1, 2], [2, 1]),
      matrix("E", [1, 0])
    ],
    [matrix("F"), matrix("G", [0, 1])]
  ]);

  expect(graph.length).toEqual(4);
});

it("merges connections from one node to another", () => {
  const b = link(matrix("A", [1, 0], [1, 2]));
  const a = link(matrix("B", [1, 2], [2, 1]));

  const graph = buildGraph([[a, b]]);

  expect(graph.length).toEqual(3);
  expect(graph[0].connections.keys()).toContain(graph[1]);
  expect(graph[0].connections.keys()).toContain(graph[2]);
});

it("finds node in graph by identity", () => {
  const station = new Node("STATION", 9);
  const mine = new Node("MINE");
  const graph = [station, mine];

  expect(findNode(graph, { type: "MINE" })).toEqual(mine);
  expect(findNode(graph, { type: "STATION", id: 9 })).toEqual(station);
});

it("finds a route between graph nodes", () => {
  const a = link(matrix("A", [1, 0], [1, 2]));
  const b = link(matrix("B", [1, 0], [1, 2]));
  const c = link(matrix("C", [1, 0], [1, 2]));

  const graph = buildGraph([[a, b, c]]);

  const start = graph.find(byType("A0"));
  const end = graph.find(byType("C1"));

  const routes = findRoutes(start, end);

  expect(routes).toHaveLength(1);
  expect(routes[0]).toEqual(
    expect.arrayContaining([start, a[1][2], b[1][2], end])
  );
});

it.each([5, 6])("cannot reverse between the branches of tile %i", value => {
  const junction = getNodes({ type: "TILE", value, rotation: 0, x: 1, y: 1 });
  const graph = buildGraph([
    [null, value === 6 ? matrix("B", [2, 1]) : null, null],
    [matrix("A", [1, 2]), junction, value === 5 ? matrix("B", [1, 0]) : null],
    [null, matrix("C", [0, 1]), null]
  ]);
  const left = graph.find(byType("A0"));
  const other = graph.find(byType("B0"));
  const stem = graph.find(byType("C0"));

  expect(findRoutes(left, other)).toHaveLength(0);
  expect(findRoutes(left, stem)).toHaveLength(1);
  expect(findRoutes(other, stem)).toHaveLength(1);
});

/*       a    b    c
  -->  * -- * -\- * \
  Start          *    *  <--- Finish
                 \ * /
                d    e
  */
it("finds all routes between graph nodes", () => {
  const a = link(matrix("A", [1, 0], [1, 2]));
  const b = link(
    matrix("B", [1, 0], [1, 2], [2, 1]),
    [
      [1, 0],
      [1, 2]
    ],
    [
      [1, 0],
      [2, 1]
    ]
  );
  const c = link(matrix("C", [1, 0], [2, 1]));
  const d = link(matrix("D", [0, 1], [1, 2]));
  const e = link(matrix("E", [0, 1], [1, 0]));

  const graph = buildGraph([
    [a, b, c],
    [null, d, e]
  ]);

  const start = graph.find(byType("A0"));
  const end = graph.find(byType("E0"));

  const routes = findRoutes(start, end);

  expect(routes).toHaveLength(2);
  expect(routes[0]).toEqual(
    expect.arrayContaining([start, a[1][2], b[1][2], end])
  );
  expect(routes[1]).toEqual(
    expect.arrayContaining([start, a[1][2], b[2][1], end])
  );
});

/**
 * Create matrix with nodes at specified positions
 *
 * @param {String} [name]
 * @param  {...Number[]} nodes
 * @returns {Node[][]}
 */
function matrix(name: string, ...nodes: NodeCoordinates[]): Matrix {
  const matrix = [new Array(3), new Array(3), new Array(3)];

  let i = 0;
  for (const [x, y] of nodes) matrix[x][y] = new Node(`${name}${i++}`);

  return matrix;
}

/**
 * Create links between nodes in a matrix
 * If no links are provided, link all matrix nodes to each other
 */
function link(matrix: Matrix, ...links: NodeCoordinates[][]): Matrix {
  if (links.length) {
    for (const [left, right] of links)
      matrix[left[0]][left[1]].linkWith(matrix[right[0]][right[1]]);
  } else {
    const nodes = matrix.reduce(
      (result, row) => [
        ...result,
        ...row.reduce((result, node) => (node ? [...result, node] : result), [])
      ],
      []
    );

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];

      for (let j = i + 1; j < nodes.length; j++) node.linkWith(nodes[j]);
    }
  }

  return matrix;
}

function byType(type: string) {
  return (node: Node) => node.is({ type });
}
