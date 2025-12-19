
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Transaction, ItemType, StockItem } from '../types';
import { getTransactions, exportToExcel, getItems, clearTransactions } from '../services/storageService';
import { Download, AlertTriangle, Trash2, X } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [items, setItems] = useState<StockItem[]>([]);
  const [showClearModal, setShowClearModal] = useState(false);

  // Wrapped in useCallback to be stable for useEffect dependencies
  const loadData = useCallback(() => {
    setTransactions(getTransactions());
    setItems(getItems());
  }, []);

  useEffect(() => {
    loadData();

    // specific listener to auto-update dashboard when Kiosk makes a transaction in another tab
    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener('storage', handleStorageChange);
    // Custom event for same-tab updates if necessary
    window.addEventListener('transaction-updated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('transaction-updated', handleStorageChange);
    };
  }, [loadData]);

  const handleExport = () => {
    exportToExcel();
  };

  const handleClearClick = () => {
    setShowClearModal(true);
  };

  const confirmClear = () => {
    clearTransactions();
    setTransactions([]); // Immediate local update
    loadData(); // Ensure sync
    setShowClearModal(false);
  };

  const totalConsumption = transactions.reduce((acc, t) => acc + t.quantity, 0);
  
  const itemData = useMemo(() => {
    const counts: Record<string, number> = { 
      [ItemType.COFFEE]: 0, 
      [ItemType.SNACK]: 0, 
      [ItemType.DRINK]: 0 
    };
    transactions.forEach(t => {
      // Use the stored item category or fallback if needed
      if (counts[t.item] !== undefined) {
        counts[t.item] += t.quantity;
      } else if (Object.values(ItemType).includes(t.item as ItemType)) {
        // Handle case where custom categories might match enum values
        counts[t.item] += t.quantity;
      }
    });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [transactions]);

  const lowStockItems = items.filter(item => item.stock < 5);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-12 space-y-8 md:space-y-12 pb-24 bg-white relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-100 pb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">System Analytics</h2>
          <p className="text-gray-500 text-xs mt-1 uppercase tracking-[0.2em] font-medium">Lounge Operations & Logistics</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button 
            onClick={handleClearClick}
            className="flex-1 md:flex-none justify-center flex items-center gap-3 border border-red-100 text-red-600 px-4 md:px-6 py-3 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
          <button 
            onClick={handleExport}
            className="flex-1 md:flex-none justify-center flex items-center gap-3 bg-[#002D72] text-white px-4 md:px-8 py-3 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-[#003d99] shadow-lg transition-all"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-100 rounded-lg p-6 flex flex-col md:flex-row items-start gap-4 animate-fade-in shadow-sm">
          <div className="p-3 bg-white rounded-full border border-red-100 shadow-sm shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div className="flex-1 w-full">
            <div className="flex justify-between items-start">
              <h3 className="text-sm font-bold text-red-800 uppercase tracking-widest">Low Stock Warning</h3>
              <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Action Required</span>
            </div>
            <p className="text-xs text-red-600 mt-1 mb-4">The following inventory items have fallen below the threshold of 5 units:</p>
            <div className="flex flex-wrap gap-3">
              {lowStockItems.map(item => (
                <div key={item.id} className="flex items-center gap-2 px-4 py-2 rounded bg-white border border-red-200 shadow-sm">
                  <span className="text-lg">{item.icon}</span>
                  <div>
                    <span className="block text-[10px] font-bold text-gray-900 uppercase tracking-wider">{item.name}</span>
                    <span className="block text-[10px] font-bold text-red-600 uppercase tracking-widest">{item.stock} Units Remaining</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        <div className="bg-gray-50 p-6 md:p-8 rounded-lg border border-gray-100">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Total Asset Usage</h3>
          <p className="text-4xl md:text-5xl font-light text-[#002D72] mt-4">{totalConsumption}</p>
        </div>
        <div className="bg-gray-50 p-6 md:p-8 rounded-lg border border-gray-100">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">High-Demand Item</h3>
          <p className="text-3xl md:text-4xl font-light text-gray-800 mt-4 uppercase tracking-tighter truncate">
            {itemData.sort((a,b) => b.value - a.value)[0]?.name || 'N/A'}
          </p>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm">
        <div className="px-6 md:px-10 py-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-[0.3em]">Operational Log</h3>
          <span className="text-[10px] text-gray-500 font-bold uppercase hidden sm:inline">Activity History</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[600px] md:min-w-0">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 md:px-10 py-4 text-[10px] font-bold uppercase tracking-widest">Time</th>
                <th className="px-4 md:px-10 py-4 text-[10px] font-bold uppercase tracking-widest">Credential</th>
                <th className="px-4 md:px-10 py-4 text-[10px] font-bold uppercase tracking-widest">Company</th>
                <th className="px-4 md:px-10 py-4 text-[10px] font-bold uppercase tracking-widest">Allocation</th>
                <th className="px-4 md:px-10 py-4 text-[10px] font-bold uppercase tracking-widest text-right">Units</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.slice(0, 15).map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 md:px-10 py-4 md:py-6 text-xs text-gray-600 font-medium whitespace-nowrap">
                    {new Date(t.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </td>
                  <td className="px-4 md:px-10 py-4 md:py-6 text-xs font-bold text-[#002D72] uppercase tracking-wider">{t.memberName}</td>
                  <td className="px-4 md:px-10 py-4 md:py-6 text-xs font-medium text-gray-600 uppercase tracking-wider">{t.companyName}</td>
                  <td className="px-4 md:px-10 py-4 md:py-6">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                      {t.item}
                    </span>
                  </td>
                  <td className="px-4 md:px-10 py-4 md:py-6 text-right text-xs font-bold text-gray-800">{t.quantity}</td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-10 py-16 text-center text-xs text-gray-400 font-bold uppercase tracking-[0.5em]">
                    No Logs Available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showClearModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full overflow-hidden border border-gray-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 uppercase tracking-wide">Clear History?</h3>
                </div>
              </div>
              <button 
                onClick={() => setShowClearModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 bg-gray-50/50">
              <p className="text-sm text-gray-600 leading-relaxed">
                This will <span className="font-bold text-red-600">permanently delete</span> all transaction logs from the local database. This action is irreversible and affects all exported reports.
              </p>
            </div>
            <div className="p-4 bg-white flex justify-end gap-3 border-t border-gray-100">
              <button 
                onClick={() => setShowClearModal(false)}
                className="px-6 py-3 rounded text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmClear}
                className="px-6 py-3 rounded text-[10px] font-bold uppercase tracking-widest bg-red-600 text-white hover:bg-red-700 shadow-lg transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-3 h-3" />
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
