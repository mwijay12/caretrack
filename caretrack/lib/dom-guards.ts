/**
 * DOM Mutation Guard for React 19 / Next.js
 *
 * Prevents "NotFoundError: Failed to execute 'removeChild' on 'Node':
 * The node to be removed is not a child of this node" crashes caused by
 * Google Chrome / Edge auto-translate, Grammarly, or browser extensions
 * that wrap text nodes in <font> or restructure DOM elements.
 */

if (typeof window !== "undefined" && typeof Node === "function" && Node.prototype) {
  const globalWithGuard = window as unknown as { __caretrack_dom_guard_installed?: boolean };

  if (!globalWithGuard.__caretrack_dom_guard_installed) {
    globalWithGuard.__caretrack_dom_guard_installed = true;

    const originalRemoveChild = Node.prototype.removeChild;
    Node.prototype.removeChild = function <T extends Node>(child: T): T {
      try {
        return originalRemoveChild.call(this, child) as T;
      } catch (error) {
        if (error instanceof DOMException && error.name === "NotFoundError") {
          // If the child was reparented (e.g. by Google Translate wrapping in <font>),
          // remove it from its actual parent safely or return it.
          if (child.parentNode && child.parentNode !== this) {
            try {
              return child.parentNode.removeChild(child) as T;
            } catch {
              return child;
            }
          }
          return child;
        }
        throw error;
      }
    };

    const originalInsertBefore = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function <T extends Node>(
      newNode: T,
      referenceNode: Node | null
    ): T {
      try {
        return originalInsertBefore.call(this, newNode, referenceNode) as T;
      } catch (error) {
        if (error instanceof DOMException && error.name === "NotFoundError") {
          // If the reference node was moved or unmounted by an extension, append to container
          try {
            return this.appendChild(newNode) as T;
          } catch {
            return newNode;
          }
        }
        throw error;
      }
    };
  }
}

export {};
