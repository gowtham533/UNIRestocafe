import React, { useState, useEffect } from 'react';

function Restaurant() {
  const [cart, setCart] = useState({});
  const [activeCategory, setActiveCategory] = useState('');
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        const response = await fetch('https://zartek-task.vercel.app/api/resto-cafe');
        if (!response.ok) throw new Error('Failed to fetch menu data');
        
        const result = await response.json();
        setMenuData(result.data[0]);
        
        if (result.data[0]?.table_menu_list?.length > 0) {
          setActiveCategory(result.data[0].table_menu_list[0].menu_category);
        }
        
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchMenuData();
  }, []);

  const updateQuantity = (itemId, change) => {
    setCart(prev => {
      const currentQty = prev[itemId] || 0;
      const newQty = Math.max(0, currentQty + change);
      
      if (newQty === 0) {
        const { [itemId]: removed, ...rest } = prev;
        return rest;
      }
      
      return { ...prev, [itemId]: newQty };
    });
  };

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  };

  const getDishTypeColor = (dishType) => {
    const colorMap = { 1: 'red', 2: 'green', 3: 'orange' };
    return colorMap[dishType] || 'gray';
  };

  const categories = menuData?.table_menu_list?.map(cat => cat.menu_category) || [];

  const getCurrentCategoryDishes = () => {
    if (!menuData || !activeCategory) return [];
    const category = menuData.table_menu_list.find(cat => cat.menu_category === activeCategory);
    return category?.category_dishes || [];
  };

  const menuItems = getCurrentCategoryDishes();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fdfcfb] to-[#f8f6f4]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fdfcfb] to-[#f8f6f4]">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-2">Error loading menu</p>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Lato:wght@300;400;600&display=swap');
        
        body {
          margin: 0;
          padding: 0;
          font-family: 'Lato', sans-serif;
        }

        .font-display {
          font-family: 'Playfair Display', serif;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .menu-item {
          animation: fadeInUp 0.6s ease forwards;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .badge-pulse {
          animation: pulse 2s ease-in-out infinite;
        }

        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-[#fdfcfb] to-[#f8f6f4]">
        <header className="bg-gradient-to-br from-slate-800 to-slate-700 shadow-lg sticky top-0 z-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-6">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white drop-shadow-md">
                {menuData?.restaurant_name || 'Restaurant'}
              </h1>
              <button className="relative flex items-center gap-3 bg-white hover:bg-red-50 text-slate-800 px-6 py-3 rounded-full font-semibold shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105">
                <span className="text-sm sm:text-base">My Orders</span>
                <div className="relative">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                  {getTotalItems() > 0 && (
                    <span className="badge-pulse absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {getTotalItems()}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>
        </header>

        <nav className="bg-white border-b border-gray-200 sticky top-[88px] z-40 shadow-sm">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex overflow-x-auto hide-scrollbar gap-2 py-4">
              {categories.map((categoryName) => (
                <button
                  key={categoryName}
                  onClick={() => setActiveCategory(categoryName)}
                  className={`relative whitespace-nowrap px-6 py-2 text-sm font-semibold transition-colors duration-300
                    ${activeCategory === categoryName ? 'text-red-600' : 'text-gray-600 hover:text-red-600'}
                    after:content-[''] after:absolute after:bottom-[-2px] after:left-1/2 after:-translate-x-1/2 
                    after:h-[2px] after:bg-red-600 after:transition-all after:duration-300
                    ${activeCategory === categoryName ? 'after:w-full' : 'after:w-0 hover:after:w-full'}
                  `}
                >
                  {categoryName}
                </button>
              ))}
            </div>
          </div>
        </nav>

        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-6xl mx-auto space-y-6">
            {menuItems.map((item, index) => {
              const isAvailable = item.dish_Availability;
              const hasCustomization = item.addonCat && item.addonCat.length > 0;
              const quantity = cart[item.dish_id] || 0;
              const color = getDishTypeColor(item.dish_Type);
              
              return (
                <div
                  key={item.dish_id}
                  className={`menu-item bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-400 hover:shadow-2xl hover:-translate-y-1 ${!isAvailable ? 'relative' : ''}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {!isAvailable && (
                    <>
                      <div className="absolute inset-0 bg-white/85 z-10"></div>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-red-600 text-white px-6 py-2 font-bold text-sm tracking-wider rotate-[-12deg] shadow-lg">
                        NOT AVAILABLE
                      </div>
                    </>
                  )}
                  
                  <div className="flex flex-col sm:flex-row">
                    <div className="flex-1 p-6 sm:p-8">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`w-3 h-3 bg-${color}-500 rounded-full`}></span>
                            <h3 className="font-display text-2xl font-semibold text-gray-900">
                              {item.dish_name}
                            </h3>
                          </div>
                          <p className="text-red-600 font-bold text-xl">
                            {item.dish_currency} {item.dish_price.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {item.dish_description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          {hasCustomization && (
                            <p className="text-sm text-green-600 font-medium mb-1">
                            customization available
                            </p>
                          )}
                          <p className="text-sm text-gray-500">{item.dish_calories} calories</p>
                        </div>
                        
                        <div className={`flex items-center gap-3 rounded-full px-4 py-2 ${isAvailable ? 'bg-green-50' : 'bg-gray-100 opacity-50'}`}>
                          <button
                            onClick={() => updateQuantity(item.dish_id, -1)}
                            disabled={!isAvailable}
                            className={`w-8 h-8 ${isAvailable ? 'bg-green-600 hover:bg-green-700 active:scale-95' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 hover:scale-110`}
                          >
                            −
                          </button>
                          <span className="w-8 text-center font-bold text-gray-900">
                            {quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.dish_id, 1)}
                            disabled={!isAvailable}
                            className={`w-8 h-8 ${isAvailable ? 'bg-green-600 hover:bg-green-700 active:scale-95' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 hover:scale-110`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="w-full sm:w-48 h-48 sm:h-auto overflow-hidden">
                      <img
                        src={item.dish_image}
                        alt={item.dish_name}
                        className={`w-full h-full object-cover transition-transform duration-400 hover:scale-105 ${!isAvailable ? 'grayscale' : ''}`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </>
  );
}

export default Restaurant