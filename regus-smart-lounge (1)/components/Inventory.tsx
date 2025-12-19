
import React, { useState, useEffect, useRef } from 'react';
import { StockItem, ItemType } from '../types';
import { getItems, updateItem, deleteItem } from '../services/storageService';
import { Plus, Trash2, Image as ImageIcon, Save, X, Package, AlertCircle } from 'lucide-react';

const Inventory: React.FC = () => {
  const [items, setItems] = useState<StockItem[]>([]);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setItems(getItems());
  }, []);

  const handleAddNew = () => {
    setEditingItem({
      id: crypto.randomUUID(),
      name: '',
      category: ItemType.SNACK, // Default to Snack
      icon: '📦',
      price: 0,
      stock: 0
    });
  };

  const handleSave = () => {
    if (editingItem && editingItem.name) {
      updateItem(editingItem);
      setItems(getItems());
      setEditingItem(null);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this product?")) {
      deleteItem(id);
      setItems(getItems());
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingItem) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingItem({ ...editingItem, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto space-y-8 md:space-y-12 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-100 pb-8 gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">Inventory Control</h2>
          <p className="text-gray-500 text-xs mt-1 uppercase tracking-[0.2em] font-medium">Catalog & Resource Allocation</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="w-full md:w-auto flex items-center justify-center gap-3 bg-[#002D72] text-white px-8 py-3 rounded text-[10px] font-bold uppercase tracking-widest hover:bg-[#003d99] shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {items.map(item => {
          const isLowStock = item.stock < 5;
          return (
            <div key={item.id} className={`bg-white border rounded-lg overflow-hidden flex flex-col group transition-all ${isLowStock ? 'border-red-200 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'border-gray-100'}`}>
              <div className="aspect-video bg-gray-50 relative flex items-center justify-center">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl opacity-50">{item.icon}</span>
                )}
                {isLowStock && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-600 text-white px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider shadow-sm z-10">
                    <AlertCircle className="w-3 h-3" />
                    Low Stock
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 z-20">
                  <div className="flex gap-2">
                    <button onClick={() => setEditingItem(item)} className="p-3 bg-white text-[#002D72] rounded hover:scale-110 transition-transform"><Save className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-3 bg-white text-red-600 rounded hover:scale-110 transition-transform"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900">{item.name}</h3>
                    <p className="text-[10px] text-gray-500 font-bold mt-1">{item.price.toFixed(2)} LYD</p>
                  </div>
                  <span className="text-[10px] bg-[#002D72]/10 text-[#002D72] px-2 py-0.5 rounded font-bold uppercase">{item.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className={`w-3 h-3 ${isLowStock ? 'text-red-500' : 'text-gray-400'}`} />
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${isLowStock ? 'text-red-600' : 'text-gray-600'}`}>
                    Available Units: {item.stock}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editingItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1D1D1B] p-6 flex justify-between items-center text-white">
              <h3 className="text-xs font-bold uppercase tracking-[0.3em]">Product Specification</h3>
              <button onClick={() => setEditingItem(null)} className="hover:text-red-400 transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 md:p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors overflow-hidden"
                >
                  {editingItem.imageUrl ? (
                    <img src={editingItem.imageUrl} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Upload Asset</span>
                    </>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                </div>
                <div className="space-y-6">
                  <div className="border-b border-gray-100 pb-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Product Name</label>
                    <input 
                      className="w-full text-lg font-light text-gray-900 focus:outline-none bg-transparent placeholder-gray-400" 
                      value={editingItem.name} 
                      onChange={e => setEditingItem({...editingItem, name: e.target.value})}
                      placeholder="Enter name..."
                    />
                  </div>
                  <div className="border-b border-gray-100 pb-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Category</label>
                    <select
                      className="w-full text-sm font-medium text-gray-900 focus:outline-none bg-transparent"
                      value={editingItem.category}
                      onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                    >
                      <option value={ItemType.COFFEE}>Hot Drinks (Coffee/Tea)</option>
                      <option value={ItemType.SNACK}>Snacks</option>
                      <option value={ItemType.DRINK}>Cold Drinks</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="border-b border-gray-100 pb-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Price (LYD)</label>
                      <input 
                        type="number"
                        step="0.01"
                        className="w-full text-lg font-bold focus:outline-none text-gray-900 bg-transparent" 
                        value={editingItem.price} 
                        onChange={e => setEditingItem({...editingItem, price: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                    <div className="border-b border-gray-100 pb-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Stock Level</label>
                      <input 
                        type="number"
                        className="w-full text-lg font-bold focus:outline-none text-[#002D72] bg-transparent" 
                        value={editingItem.stock} 
                        onChange={e => setEditingItem({...editingItem, stock: parseInt(e.target.value) || 0})}
                      />
                    </div>
                    <div className="border-b border-gray-100 pb-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Icon/Emoji</label>
                      <input 
                        className="w-full text-lg text-center text-gray-900 focus:outline-none bg-transparent" 
                        value={editingItem.icon} 
                        onChange={e => setEditingItem({...editingItem, icon: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <button 
                onClick={handleSave}
                className="w-full py-4 bg-[#002D72] text-white font-bold uppercase tracking-widest text-xs rounded hover:bg-[#003d99] shadow-xl transition-all"
              >
                Commit Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
