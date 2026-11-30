import type { Tile } from "./tile";

export interface Identity {
  id?: number;
  type: string;
}

export default class Node {
  identity: Identity[];
  connections: Map<Node, Tile | undefined>;

  /**
   * Create a new node
   */
  constructor(type: string = "TILE", id?: number) {
    this.identity = [{ id, type }];
    this.connections = new Map();
  }

  /**
   * Check if this node has identity of specified type (and maybe id)
   * This is needed to find a node with specified type/id in graph
   */
  is(identity: Identity): boolean {
    const { type, id } = identity;

    return (
      this.identity.find(i => i.type === type && (id ? i.id === id : true)) !==
      undefined
    );
  }

  /**
   * Add provided identities to identity of this node
   */
  identifyAs(identities: Identity[]): Node {
    for (const identity of identities)
      if (!this.is(identity)) this.identity.push(identity);

    return this;
  }

  /**
   * Add connections between this and other node
   */
  linkWith(node: Node, tile?: Tile): Node {
    if (node === this) return this;

    this.connections.set(node, tile);
    node.connections.set(this, tile);

    return this;
  }

  /**
   * Remove connections between this and other node
   */
  unlinkFrom(node: Node): Node {
    if (node === this) return this;

    this.connections.delete(node);
    node.connections.delete(this);

    return this;
  }

  /**
   * Replaces all connections to this node with connections to provided target
   */
  replaceWith(target: Node): Node {
    if (target === this) return this;

    for (const [node, tile] of this.connections) {
      this.unlinkFrom(node);
      target.linkWith(node, tile);
    }

    return target.identifyAs(this.identity);
  }
}
