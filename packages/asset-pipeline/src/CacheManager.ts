export interface AssetMetadata {
  id: string;
  type: 'model' | 'texture' | 'audio' | 'animation';
  name: string;
  path: string;
  size: number;
  createdAt: Date;
}

export class AssetCache {
  private assets = new Map<string, AssetMetadata>();

  add(asset: AssetMetadata): void {
    this.assets.set(asset.id, asset);
  }

  get(id: string): AssetMetadata | undefined {
    return this.assets.get(id);
  }

  remove(id: string): void {
    this.assets.delete(id);
  }

  list(): AssetMetadata[] {
    return Array.from(this.assets.values());
  }
}
