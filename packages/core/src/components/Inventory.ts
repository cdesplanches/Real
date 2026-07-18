export interface Inventory {
  slots: number;
  weightLimit: number;
  items: InventoryItem[];
}

export interface InventoryItem {
  id: string;
  name: string;
  weight: number;
  quantity: number;
}

export function createInventory(slots: number, weightLimit: number): Inventory {
  return {
    slots,
    weightLimit,
    items: [],
  };
}

export function addItem(inventory: Inventory, item: InventoryItem): Inventory {
  const newInventory = { ...inventory, items: [...inventory.items] };
  const existing = newInventory.items.find((i) => i.id === item.id);
  if (existing) {
    existing.quantity += item.quantity;
  } else if (newInventory.items.length < newInventory.slots) {
    newInventory.items.push(item);
  }
  return newInventory;
}

export function removeItem(inventory: Inventory, itemId: string, quantity = 1): Inventory {
  const newInventory = { ...inventory, items: [...inventory.items] };
  const index = newInventory.items.findIndex((i) => i.id === itemId);
  if (index !== -1) {
    newInventory.items[index].quantity -= quantity;
    if (newInventory.items[index].quantity <= 0) {
      newInventory.items.splice(index, 1);
    }
  }
  return newInventory;
}
