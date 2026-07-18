export type BlackboardValue = string | number | boolean | object | null | undefined;

export class Blackboard {
  private data: Map<string, BlackboardValue> = new Map();

  set(key: string, value: BlackboardValue): void {
    this.data.set(key, value);
  }

  get<T = BlackboardValue>(key: string): T | undefined {
    return this.data.get(key) as T | undefined;
  }

  has(key: string): boolean {
    return this.data.has(key);
  }

  delete(key: string): void {
    this.data.delete(key);
  }

  clear(): void {
    this.data.clear();
  }

  getAll(): Record<string, BlackboardValue> {
    return Object.fromEntries(this.data);
  }
}
