export interface MeshRef {
  modelId: string;
  materialId?: string;
  visible: boolean;
}

export function createMeshRef(modelId: string, materialId?: string): MeshRef {
  return {
    modelId,
    materialId,
    visible: true,
  };
}
