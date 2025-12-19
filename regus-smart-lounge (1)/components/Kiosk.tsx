
import React, { useState, useEffect } from 'react';
import { StockItem, Transaction, ItemType } from '../types';
import { saveTransaction, getItems } from '../services/storageService';
import { CheckCircle, Minus, Plus, User, Building2, ChevronLeft, Coffee, Cookie, GlassWater, ShoppingBag, Trash2, X } from 'lucide-react';

const Kiosk: React.FC = () => {
  const [items, setItems] = useState<StockItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  
  // Cart State
  const [cart, setCart] = useState<{item: StockItem, quantity: number}[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // User details now live at the session level until checkout
  const [memberName, setMemberName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setItems(getItems());
  }, []);

  // Map internal categories to display configuration
  const CATEGORIES = [
    { 
      id: ItemType.COFFEE, 
      label: 'Hot Drinks', 
      sub: 'Coffee & Tea', 
      icon: <Coffee className="w-12 h-12 mb-4" />,
      color: 'bg-amber-900',
      textColor: 'text-amber-900'
    },
    { 
      id: ItemType.SNACK, 
      label: 'Snacks', 
      sub: 'Energy Bars & Treats', 
      icon: <Cookie className="w-12 h-12 mb-4" />,
      color: 'bg-orange-600',
      textColor: 'text-orange-600'
    },
    { 
      id: ItemType.DRINK, 
      label: 'Cold Drinks', 
      sub: 'Water & Sodas', 
      icon: <GlassWater className="w-12 h-12 mb-4" />,
      color: 'bg-blue-600',
      textColor: 'text-blue-600'
    }
  ];

  const getAvailableStock = (item: StockItem) => {
    const inCart = cart.find(c => c.item.id === item.id)?.quantity || 0;
    return item.stock - inCart;
  };

  const handleItemSelect = (item: StockItem) => {
    if (getAvailableStock(item) <= 0) return;
    setSelectedItem(item);
    setQuantity(1);
  };

  const handleQuantityChange = (delta: number) => {
    if (!selectedItem) return;
    const next = quantity + delta;
    const max = getAvailableStock(selectedItem);
    if (next >= 1 && next <= max) {
      setQuantity(next);
    }
  };

  const addToCart = () => {
    if (!selectedItem) return;
    
    setCart(prev => {
      const existing = prev.find(c => c.item.id === selectedItem.id);
      if (existing) {
        return prev.map(c => c.item.id === selectedItem.id ? { ...c, quantity: c.quantity + quantity } : c);
      }
      return [...prev, { item: selectedItem, quantity }];
    });

    setSelectedItem(null);
    setQuantity(1);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(c => c.item.id !== itemId));
  };

  const handleFinalizeOrder = () => {
    if (!memberName || !companyName || cart.length === 0) return;

    // Save each item as a transaction
    cart.forEach(cartItem => {
      const newTransaction: Transaction = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        memberName,
        companyName,
        itemId: cartItem.item.id,
        itemName: cartItem.item.name,
        item: cartItem.item.category,
        quantity: cartItem.quantity
      };
      saveTransaction(newTransaction);
    });

    setIsSuccess(true);
    
    setTimeout(() => {
      setIsSuccess(false);
      setCart([]);
      setIsCartOpen(false);
      setMemberName('');
      setCompanyName('');
      setSelectedItem(null);
      setSelectedCategory(null);
      setItems(getItems()); 
    }, 2000);
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white animate-fade-in">
        <div className="w-24 h-24 bg-[#002D72]/10 rounded-full flex items-center justify-center mb-8">
          <CheckCircle className="w-12 h-12 text-[#002D72]" />
        </div>
        <h2 className="text-2xl font-light text-[#002D72] uppercase tracking-[0.2em]">Order Confirmed</h2>
        <p className="text-gray-500 mt-4 text-sm uppercase tracking-wider">Please enjoy your refreshments</p>
      </div>
    );
  }

  // --- CART MODAL ---
  if (isCartOpen) {
    const totalItems = cart.reduce((acc, c) => acc + c.quantity, 0);
    
    return (
      <div className="flex flex-col h-full bg-white animate-fade-in fixed inset-0 z-[60] overflow-hidden">
        <div className="p-6 md:p-8 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
           <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-light text-gray-900 uppercase tracking-tight">Your Order</h2>
            <div className="w-12 h-1 bg-[#002D72]"></div>
           </div>
           <button 
             onClick={() => setIsCartOpen(false)}
             className="p-2 hover:bg-gray-100 rounded-full transition-colors"
           >
             <X className="w-6 h-6 text-gray-400" />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {cart.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-sm font-bold uppercase tracking-widest">Your basket is empty</p>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="mt-6 px-6 py-2 border border-gray-200 rounded text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-colors"
                >
                  Browse Items
                </button>
             </div>
          ) : (
            <div className="space-y-4">
              {cart.map((lineItem) => (
                <div key={lineItem.item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded flex items-center justify-center text-xl shadow-sm">
                      {lineItem.item.icon}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide">{lineItem.item.name}</h4>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Qty: {lineItem.quantity}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromCart(lineItem.item.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              <div className="flex justify-end pt-4">
                 <p className="text-sm font-bold text-gray-900 uppercase tracking-widest">Total Items: {totalItems}</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 md:p-8 border-t border-gray-100 bg-gray-50/50 shrink-0">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="group border-b border-gray-200 py-2 focus-within:border-[#002D72] transition-colors bg-white px-4 rounded-t-lg md:bg-transparent md:px-0">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Member Name</label>
                <div className="flex items-center mt-1">
                  <User className="w-4 h-4 text-gray-400 mr-3" />
                  <input
                    type="text"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Required"
                    className="w-full bg-transparent text-base text-gray-900 focus:outline-none placeholder-gray-400"
                  />
                </div>
              </div>
              <div className="group border-b border-gray-200 py-2 focus-within:border-[#002D72] transition-colors bg-white px-4 rounded-t-lg md:bg-transparent md:px-0">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Company Name</label>
                <div className="flex items-center mt-1">
                  <Building2 className="w-4 h-4 text-gray-400 mr-3" />
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Required"
                    className="w-full bg-transparent text-base text-gray-900 focus:outline-none placeholder-gray-400"
                  />
                </div>
              </div>
            </div>
            
            <button
              onClick={handleFinalizeOrder}
              disabled={cart.length === 0 || !memberName || !companyName}
              className={`
                w-full py-4 rounded font-bold uppercase tracking-[0.2em] text-xs transition-all shadow-xl
                ${(cart.length === 0 || !memberName || !companyName)
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#002D72] text-white hover:bg-[#003d99]'
                }
              `}
            >
              Confirm Log & Complete
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- VIEW 1: CATEGORY SELECTION ---
  if (!selectedCategory) {
    const totalInCart = cart.reduce((acc, c) => acc + c.quantity, 0);

    return (
      <div className="flex flex-col h-full max-w-6xl mx-auto p-6 md:p-12 space-y-8 md:space-y-12 relative overflow-y-auto">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-light text-gray-900 uppercase tracking-tighter">Choose your Refreshment</h1>
            <div className="w-12 h-1 bg-[#002D72]"></div>
          </div>
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="group flex items-center gap-2 md:gap-3 bg-white px-4 md:px-6 py-2 md:py-3 rounded-full shadow-lg border border-gray-100 hover:border-[#002D72]/20 transition-all"
          >
             <div className="relative">
               <ShoppingBag className="w-5 h-5 text-gray-700 group-hover:text-[#002D72] transition-colors" />
               {totalInCart > 0 && (
                 <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                   {totalInCart}
                 </span>
               )}
             </div>
             <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600 group-hover:text-[#002D72] hidden sm:inline">My Order</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 pb-24">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="group relative overflow-hidden rounded-2xl bg-white border border-gray-100 hover:border-[#002D72]/30 hover:shadow-2xl transition-all duration-300 flex flex-col items-center justify-center text-center p-8 md:p-8"
            >
              <div className={`p-6 rounded-full bg-gray-50 group-hover:bg-white group-hover:scale-110 transition-all duration-500 mb-6 ${cat.textColor}`}>
                {cat.icon}
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 uppercase tracking-widest mb-2">{cat.label}</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-[0.2em]">{cat.sub}</p>
              
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#002D72]/10 rounded-2xl pointer-events-none"></div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- VIEW 2: ITEM SELECTION ---
  const filteredItems = items.filter(item => item.category === selectedCategory);
  const activeCategory = CATEGORIES.find(c => c.id === selectedCategory);
  const totalInCart = cart.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto p-4 md:p-12 space-y-6 md:space-y-8 pb-32 md:pb-24 overflow-y-auto">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4 md:gap-6">
          <button 
            onClick={() => { setSelectedCategory(null); setSelectedItem(null); }}
            className="p-2 md:p-3 rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-light text-gray-900 uppercase tracking-tighter">{activeCategory?.label}</h1>
            <div className="w-12 h-1 bg-[#002D72]"></div>
          </div>
        </div>

        <button 
            onClick={() => setIsCartOpen(true)}
            className="group flex items-center gap-2 md:gap-3 bg-white px-4 md:px-6 py-2 md:py-3 rounded-full shadow-lg border border-gray-100 hover:border-[#002D72]/20 transition-all"
          >
             <div className="relative">
               <ShoppingBag className="w-5 h-5 text-gray-700 group-hover:text-[#002D72] transition-colors" />
               {totalInCart > 0 && (
                 <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                   {totalInCart}
                 </span>
               )}
             </div>
             <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600 group-hover:text-[#002D72] hidden sm:inline">My Order</span>
          </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredItems.map((item) => {
          const available = getAvailableStock(item);
          return (
            <button
              key={item.id}
              disabled={available <= 0}
              onClick={() => handleItemSelect(item)}
              className={`
                relative overflow-hidden rounded-lg border transition-all duration-300 flex flex-col text-left
                ${selectedItem?.id === item.id 
                  ? 'border-[#002D72] shadow-xl bg-white scale-[1.02]' 
                  : 'border-gray-100 bg-white hover:border-gray-300'
                }
                ${available <= 0 ? 'opacity-50 grayscale cursor-not-allowed' : ''}
              `}
            >
              <div className="aspect-video w-full bg-gray-50 flex items-center justify-center relative overflow-hidden">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">{item.icon}</span>
                )}
                {available <= 0 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="bg-white text-black text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Out of Stock</span>
                  </div>
                )}
              </div>
              <div className="p-3 md:p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="block text-[10px] md:text-xs font-bold text-[#002D72] uppercase tracking-widest line-clamp-1">{item.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="block text-xs md:text-sm font-bold text-gray-900">{item.price.toFixed(2)} LYD</span>
                  <span className="text-gray-900 text-[9px] font-bold uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded">Qty: {available}</span>
                </div>
              </div>
              {selectedItem?.id === item.id && (
                <div className="absolute top-3 right-3 w-3 h-3 bg-[#002D72] rounded-full ring-2 ring-white"></div>
              )}
            </button>
          );
        })}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
            No items available in this category
          </div>
        )}
      </div>

      {/* Item Selection Panel - Only quantity and Add to Order */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 transition-all duration-500 ${selectedItem ? 'translate-y-0' : 'translate-y-full opacity-0 pointer-events-none'}`}>
        <div className="bg-white p-6 md:p-10 md:rounded-t-lg shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 max-w-6xl mx-auto">
            <div className="flex items-center gap-6 w-full md:w-auto">
               <div className="hidden md:block w-16 h-16 bg-gray-50 rounded flex items-center justify-center text-2xl">
                  {selectedItem?.icon}
               </div>
               <div>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-widest">Selection</span>
                  <span className="block text-xl text-[#002D72] font-light uppercase tracking-tight">{selectedItem?.name}</span>
                  <span className="block text-xs text-gray-500 font-bold mt-1">{selectedItem?.price.toFixed(2)} LYD each</span>
               </div>
            </div>

            <div className="flex flex-row items-center gap-4 md:gap-6 w-full md:w-auto">
                <div className="flex items-center space-x-2 md:space-x-4 bg-gray-50 p-2 rounded-md">
                    <button 
                      onClick={() => handleQuantityChange(-1)}
                      className="w-10 h-10 flex items-center justify-center bg-white rounded border border-gray-200 text-gray-400 hover:text-gray-800 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-xl md:text-2xl font-light text-gray-900 w-8 md:w-12 text-center">{quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(1)}
                      className="w-10 h-10 flex items-center justify-center bg-[#002D72] rounded text-white hover:bg-[#003d99] transition-colors shadow-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                </div>

                <button
                  onClick={addToCart}
                  disabled={!selectedItem}
                  className="flex-1 md:w-64 py-4 rounded font-bold uppercase tracking-[0.2em] text-xs transition-all bg-[#002D72] text-white hover:bg-[#003d99] shadow-xl flex items-center justify-center gap-2"
                >
                  <span className="hidden sm:inline">Add to Order</span>
                  <span className="sm:hidden">Add</span>
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[9px]">{(selectedItem ? selectedItem.price * quantity : 0).toFixed(2)} LYD</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Kiosk;
