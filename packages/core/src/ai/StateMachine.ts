export type FSMState = string;

export interface FSMTransition {
  from: FSMState;
  to: FSMState;
  condition: () => boolean;
}

export class StateMachine {
  private currentState: FSMState;
  private transitions: FSMTransition[] = [];
  private stateHandlers: Map<FSMState, { enter?: () => void; update?: (dt: number) => void; exit?: () => void }> = new Map();

  constructor(initialState: FSMState) {
    this.currentState = initialState;
  }

  addTransition(from: FSMState, to: FSMState, condition: () => boolean): void {
    this.transitions.push({ from, to, condition });
  }

  onState(state: FSMState, handlers: { enter?: () => void; update?: (dt: number) => void; exit?: () => void }): void {
    this.stateHandlers.set(state, handlers);
  }

  getState(): FSMState {
    return this.currentState;
  }

  update(dt: number): void {
    const handler = this.stateHandlers.get(this.currentState);
    handler?.update?.(dt);

    for (const transition of this.transitions) {
      if (transition.from === this.currentState && transition.condition()) {
        handler?.exit?.();
        this.currentState = transition.to;
        this.stateHandlers.get(this.currentState)?.enter?.();
        break;
      }
    }
  }
}
