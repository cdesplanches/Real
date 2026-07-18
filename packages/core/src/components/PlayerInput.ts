export interface PlayerInput {
  device: 'keyboard_mouse' | 'gamepad' | 'touch';
  moveAxis: [number, number];
  lookAxis: [number, number];
  actions: Record<string, boolean>;
}

export function createPlayerInput(device: 'keyboard_mouse' | 'gamepad' | 'touch' = 'keyboard_mouse'): PlayerInput {
  return {
    device,
    moveAxis: [0, 0],
    lookAxis: [0, 0],
    actions: {},
  };
}
