import type { RealSpec } from '@real-engine/compiler';
import { validateRealSpec } from '@real-engine/compiler';

export interface AgentTask {
  id: string;
  type: 'game_design' | 'behavior' | 'menu_ui' | 'network' | 'asset' | 'audio' | 'qa';
  prompt: string;
  context?: Record<string, unknown>;
}

export interface AgentResult {
  taskId: string;
  success: boolean;
  output: string;
  spec?: Partial<RealSpec>;
  errors?: string[];
}

export interface Agent {
  readonly name: string;
  readonly type: AgentTask['type'];
  process(task: AgentTask): Promise<AgentResult>;
}

export class Orchestrator {
  private agents: Map<string, Agent> = new Map();

  registerAgent(agent: Agent): void {
    this.agents.set(agent.type, agent);
  }

  async processPrompt(prompt: string): Promise<{ spec: RealSpec | null; errors: string[] }> {
    const gameDesignAgent = this.agents.get('game_design');
    if (!gameDesignAgent) {
      return { spec: null, errors: ['No game design agent registered'] };
    }

    const task: AgentTask = {
      id: crypto.randomUUID(),
      type: 'game_design',
      prompt,
    };

    const result = await gameDesignAgent.process(task);
    if (!result.success || !result.spec) {
      return { spec: null, errors: result.errors || ['Agent failed'] };
    }

    const validation = validateRealSpec(result.spec);
    if (!validation.valid) {
      return { spec: null, errors: validation.errors };
    }

    return { spec: result.spec as RealSpec, errors: [] };
  }
}
