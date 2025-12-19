
export enum AppTab {
  KIOSK = 'KIOSK',
  DASHBOARD = 'DASHBOARD',
  INVENTORY = 'INVENTORY',
  SETTINGS = 'SETTINGS'
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  UNSET = 'UNSET'
}

// Added ItemType enum to satisfy Dashboard.tsx requirements
export enum ItemType {
  COFFEE = 'Coffee',
  SNACK = 'Snack',
  DRINK = 'Drink'
}

export interface StockItem {
  id: string;
  name: string;
  category: string;
  icon: string;
  imageUrl?: string;
  price: number;
  stock: number;
}

export interface Transaction {
  id: string;
  timestamp: number;
  memberName: string;
  companyName: string;
  itemId: string;
  itemName: string;
  // Added item property to store category for analytics grouping
  item: string;
  quantity: number;
}

export const DEFAULT_ITEMS: StockItem[] = [
  { id: '1', name: 'Premium Coffee', category: 'Coffee', icon: '☕', price: 0, stock: 50 },
  { id: '2', name: 'Protein Bar', category: 'Snack', icon: '🍫', price: 1.50, stock: 20 },
  { id: '3', name: 'Sparkling Water', category: 'Drink', icon: '🥤', price: 1.00, stock: 30 },
];
