export interface AI_BehaviorTree {
  treeId: string;
  blackboard: Record<string, unknown>;
  currentNode: number;
  status: 'running' | 'success' | 'failure';
}

export function createBehaviorTree(treeId: string): AI_BehaviorTree {
  return {
    treeId,
    blackboard: {},
    currentNode: 0,
    status: 'running',
  };
}
