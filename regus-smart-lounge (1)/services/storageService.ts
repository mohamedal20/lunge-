
import { Transaction, StockItem, DEFAULT_ITEMS } from '../types';
import * as XLSX from 'xlsx';

const TRANS_KEY = 'cospace_transactions';
const ITEMS_KEY = 'cospace_items';
const PIN_KEY = 'cospace_admin_pin';

// Security / Settings
export const getAdminPin = (): string => {
  return localStorage.getItem(PIN_KEY) || '1234';
};

export const setAdminPin = (pin: string): void => {
  localStorage.setItem(PIN_KEY, pin);
};

// Transactions
export const saveTransaction = (transaction: Transaction): void => {
  const existing = getTransactions();
  const updated = [transaction, ...existing];
  localStorage.setItem(TRANS_KEY, JSON.stringify(updated));
  
  // Deduct stock
  const items = getItems();
  const itemIndex = items.findIndex(i => i.id === transaction.itemId);
  if (itemIndex !== -1) {
    items[itemIndex].stock = Math.max(0, items[itemIndex].stock - transaction.quantity);
    saveItems(items);
  }
};

export const getTransactions = (): Transaction[] => {
  const data = localStorage.getItem(TRANS_KEY);
  return data ? JSON.parse(data) : [];
};

export const clearTransactions = (): void => {
  localStorage.removeItem(TRANS_KEY);
};

// Items / Inventory
export const getItems = (): StockItem[] => {
  const data = localStorage.getItem(ITEMS_KEY);
  if (!data) {
    localStorage.setItem(ITEMS_KEY, JSON.stringify(DEFAULT_ITEMS));
    return DEFAULT_ITEMS;
  }
  return JSON.parse(data);
};

export const saveItems = (items: StockItem[]): void => {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
};

export const updateItem = (item: StockItem): void => {
  const items = getItems();
  const index = items.findIndex(i => i.id === item.id);
  if (index !== -1) {
    items[index] = item;
  } else {
    items.push(item);
  }
  saveItems(items);
};

export const deleteItem = (id: string): void => {
  const items = getItems().filter(i => i.id !== id);
  saveItems(items);
};

export const exportToExcel = (): void => {
  const transactions = getTransactions();
  const items = getItems();

  if (transactions.length === 0) {
    alert("No data available to export.");
    return;
  }

  // Format data for Excel
  const reportData = transactions.map(t => {
    const date = new Date(t.timestamp);
    // Handle legacy data safely
    const anyT = t as any;
    const companyInfo = t.companyName || anyT.officeNumber || 'Unknown';
    
    // Lookup current price from inventory
    const stockItem = items.find(i => i.id === t.itemId);
    const unitPrice = stockItem ? stockItem.price : 0;
    const totalRowPrice = unitPrice * t.quantity;

    return {
      'Date': date.toLocaleDateString(),
      'Time': date.toLocaleTimeString(),
      'Member Name': t.memberName,
      'Company': companyInfo,
      'Item Name': t.itemName,
      'Category': t.item,
      'Unit Price (LYD)': unitPrice,
      'Quantity': t.quantity,
      'Total Price (LYD)': totalRowPrice
    };
  });

  // Sort by Company Name (Case Insensitive)
  reportData.sort((a, b) => {
    const nameA = (a.Company || '').toLowerCase();
    const nameB = (b.Company || '').toLowerCase();
    return nameA.localeCompare(nameB);
  });

  // Calculate Company Totals for Summary Sheet (Case Insensitive Grouping)
  const companyGroups: Record<string, { total: number, displayName: string }> = {};
  
  reportData.forEach(row => {
    const rawName = row.Company || 'Unknown';
    const key = rawName.trim().toLowerCase();
    
    if (!companyGroups[key]) {
      companyGroups[key] = { total: 0, displayName: rawName };
    } else {
        // If the stored displayName is all lowercase but the new one isn't, update it to look nicer
        const currentDisplay = companyGroups[key].displayName;
        if (currentDisplay === currentDisplay.toLowerCase() && rawName !== rawName.toLowerCase()) {
            companyGroups[key].displayName = rawName;
        }
    }
    
    companyGroups[key].total += row['Total Price (LYD)'];
  });

  const summaryData = Object.values(companyGroups).map(g => ({
    'Company': g.displayName,
    'Total Due (LYD)': g.total
  })).sort((a, b) => a.Company.toLowerCase().localeCompare(b.Company.toLowerCase()));

  // Create Workbook
  const workbook = XLSX.utils.book_new();

  // --- Sheet 1: Detailed Logs ---
  const wsDetails = XLSX.utils.json_to_sheet(reportData);
  // Set column widths
  wsDetails['!cols'] = [
    { wch: 12 }, // Date
    { wch: 12 }, // Time
    { wch: 25 }, // Member
    { wch: 25 }, // Company
    { wch: 20 }, // Item
    { wch: 15 }, // Category
    { wch: 15 }, // Unit Price
    { wch: 8 },  // Qty
    { wch: 15 }  // Total Price
  ];
  XLSX.utils.book_append_sheet(workbook, wsDetails, "Detailed Log");

  // --- Sheet 2: Company Summaries ---
  const wsSummary = XLSX.utils.json_to_sheet(summaryData);
  wsSummary['!cols'] = [
    { wch: 30 }, // Company
    { wch: 15 }  // Total Due
  ];
  XLSX.utils.book_append_sheet(workbook, wsSummary, "Company Totals");

  // Generate filename with date YYYY-MM-DD
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const fileName = `Regus_Lounge_Report_${dateStr}.xlsx`;

  // Generate and download file
  XLSX.writeFile(workbook, fileName);
};
