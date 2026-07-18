export interface CharacterController {
  speed: number;
  jumpForce: number;
  isGrounded: boolean;
  isJumping: boolean;
}

export function createCharacterController(speed: number, jumpForce: number): CharacterController {
  return {
    speed,
    jumpForce,
    isGrounded: true,
    isJumping: false,
  };
}
