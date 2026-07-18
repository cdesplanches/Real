export type BTNodeStatus = 'running' | 'success' | 'failure';

export interface BTNode {
  tick(blackboard: Record<string, unknown>): BTNodeStatus;
}

export class BTSequence implements BTNode {
  private children: BTNode[];
  private currentIndex = 0;

  constructor(children: BTNode[]) {
    this.children = children;
  }

  tick(blackboard: Record<string, unknown>): BTNodeStatus {
    while (this.currentIndex < this.children.length) {
      const status = this.children[this.currentIndex].tick(blackboard);
      if (status === 'running') return 'running';
      if (status === 'failure') {
        this.currentIndex = 0;
        return 'failure';
      }
      this.currentIndex++;
    }
    this.currentIndex = 0;
    return 'success';
  }
}

export class BTSelector implements BTNode {
  private children: BTNode[];
  private currentIndex = 0;

  constructor(children: BTNode[]) {
    this.children = children;
  }

  tick(blackboard: Record<string, unknown>): BTNodeStatus {
    while (this.currentIndex < this.children.length) {
      const status = this.children[this.currentIndex].tick(blackboard);
      if (status === 'running') return 'running';
      if (status === 'success') {
        this.currentIndex = 0;
        return 'success';
      }
      this.currentIndex++;
    }
    this.currentIndex = 0;
    return 'failure';
  }
}

export class BTAction implements BTNode {
  private action: (blackboard: Record<string, unknown>) => BTNodeStatus;

  constructor(action: (blackboard: Record<string, unknown>) => BTNodeStatus) {
    this.action = action;
  }

  tick(blackboard: Record<string, unknown>): BTNodeStatus {
    return this.action(blackboard);
  }
}

export class BTCondition implements BTNode {
  private condition: (blackboard: Record<string, unknown>) => boolean;

  constructor(condition: (blackboard: Record<string, unknown>) => boolean) {
    this.condition = condition;
  }

  tick(blackboard: Record<string, unknown>): BTNodeStatus {
    return this.condition(blackboard) ? 'success' : 'failure';
  }
}

export class BTInverter implements BTNode {
  private child: BTNode;

  constructor(child: BTNode) {
    this.child = child;
  }

  tick(blackboard: Record<string, unknown>): BTNodeStatus {
    const status = this.child.tick(blackboard);
    if (status === 'success') return 'failure';
    if (status === 'failure') return 'success';
    return 'running';
  }
}
