export interface Name {
  value: string;
}

export function createName(value: string): Name {
  return { value };
}
