import { describe, it, expect } from 'vitest';
import { StateMachine, Blackboard, BTSequence, BTSelector, BTAction, BTCondition } from '@real-engine/core';

describe('AI', () => {
  describe('StateMachine', () => {
    it('should start in initial state', () => {
      const fsm = new StateMachine('idle');
      expect(fsm.getState()).toBe('idle');
    });

    it('should transition on condition', () => {
      let shouldTransition = false;
      const fsm = new StateMachine('idle');
      fsm.addTransition('idle', 'moving', () => shouldTransition);

      fsm.update(0.016);
      expect(fsm.getState()).toBe('idle');

      shouldTransition = true;
      fsm.update(0.016);
      expect(fsm.getState()).toBe('moving');
    });
  });

  describe('Blackboard', () => {
    it('should store and retrieve values', () => {
      const bb = new Blackboard();
      bb.set('health', 100);
      bb.set('name', 'Player');

      expect(bb.get('health')).toBe(100);
      expect(bb.get('name')).toBe('Player');
    });

    it('should check existence', () => {
      const bb = new Blackboard();
      expect(bb.has('missing')).toBe(false);
      bb.set('exists', true);
      expect(bb.has('exists')).toBe(true);
    });
  });

  describe('BehaviorTree', () => {
    it('should run actions', () => {
      let executed = false;
      const action = new BTAction(() => {
        executed = true;
        return 'success';
      });

      const status = action.tick({});
      expect(status).toBe('success');
      expect(executed).toBe(true);
    });

    it('should run conditions', () => {
      const trueCondition = new BTCondition(() => true);
      const falseCondition = new BTCondition(() => false);

      expect(trueCondition.tick({})).toBe('success');
      expect(falseCondition.tick({})).toBe('failure');
    });

    it('should run sequences', () => {
      const order: number[] = [];
      const seq = new BTSequence([
        new BTAction(() => { order.push(1); return 'success'; }),
        new BTAction(() => { order.push(2); return 'success'; }),
        new BTAction(() => { order.push(3); return 'success'; }),
      ]);

      const status = seq.tick({});
      expect(status).toBe('success');
      expect(order).toEqual([1, 2, 3]);
    });

    it('should stop on failure in sequence', () => {
      const order: number[] = [];
      const seq = new BTSequence([
        new BTAction(() => { order.push(1); return 'success'; }),
        new BTAction(() => { order.push(2); return 'failure'; }),
        new BTAction(() => { order.push(3); return 'success'; }),
      ]);

      const status = seq.tick({});
      expect(status).toBe('failure');
      expect(order).toEqual([1, 2]);
    });
  });
});
