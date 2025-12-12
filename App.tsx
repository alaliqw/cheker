import React, { useState, useEffect, useMemo } from 'react';
import { Product, Tab, LocationType, Preset, LogEntry, Zone, Category, User, Shop, Task, Note } from './types';
import { DEFAULT_ZONES, DEFAULT_CATEGORIES, QUICK_PRESETS, ZONE_COLORS } from './constants';
import { ProductItem } from './components/ProductItem';
import { StatsCard } from './components/StatsCard';
import { ConfirmationModal } from './components/ConfirmationModal';
import { DateTimePicker, DatePickerModal } from './components/DateTimePicker';
import { AuthFlow } from './components/AuthFlow';
import { getTimeRemaining, formatDateTime, toInputDateTime } from './utils/dateUtils';

// Icons
const IconDashboard = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>;
const IconList = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
const IconPlus = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;
const IconCheck = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconAlert = () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const IconHistory = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconBox = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
const IconLogout = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const IconCalendar = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const IconPencil = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>;
const IconTrash = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentShop, setCurrentShop] = useState<Shop | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [zones, setZones] = useState<Zone[]>(DEFAULT_ZONES);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  
  // Planner State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  const [isLoaded, setIsLoaded] = useState(false);

  // State for modals
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  // Planner Modals
  const [deletingItem, setDeletingItem] = useState<{ type: 'task' | 'note', id: string } | null>(null);
  const [editingItem, setEditingItem] = useState<{ type: 'task' | 'note', id: string, text: string } | null>(null);

  // Load Data for specific shop
  useEffect(() => {
    if (!currentShop) return;

    const shopId = currentShop.id;
    const savedProducts = localStorage.getItem(`baggins_inventory_${shopId}`);
    const savedHistory = localStorage.getItem(`baggins_history_${shopId}`);
    const savedZones = localStorage.getItem(`baggins_zones_${shopId}`);
    const savedCategories = localStorage.getItem(`baggins_categories_${shopId}`);
    const savedTasks = localStorage.getItem(`baggins_tasks_${shopId}`);
    const savedNotes = localStorage.getItem(`baggins_notes_${shopId}`);
    
    setProducts(savedProducts ? JSON.parse(savedProducts) : []);
    setHistory(savedHistory ? JSON.parse(savedHistory) : []);
    setZones(savedZones ? JSON.parse(savedZones) : DEFAULT_ZONES);
    setCategories(savedCategories ? JSON.parse(savedCategories) : DEFAULT_CATEGORIES);
    setTasks(savedTasks ? JSON.parse(savedTasks) : []);
    setNotes(savedNotes ? JSON.parse(savedNotes) : []);
    
    setIsLoaded(true);
  }, [currentShop]);

  // Save Data
  useEffect(() => {
    if (isLoaded && currentShop) {
      const shopId = currentShop.id;
      localStorage.setItem(`baggins_inventory_${shopId}`, JSON.stringify(products));
      localStorage.setItem(`baggins_history_${shopId}`, JSON.stringify(history));
      localStorage.setItem(`baggins_zones_${shopId}`, JSON.stringify(zones));
      localStorage.setItem(`baggins_categories_${shopId}`, JSON.stringify(categories));
      localStorage.setItem(`baggins_tasks_${shopId}`, JSON.stringify(tasks));
      localStorage.setItem(`baggins_notes_${shopId}`, JSON.stringify(notes));
    }
  }, [products, history, zones, categories, tasks, notes, isLoaded, currentShop]);

  // Auth Handler
  const handleAuthComplete = (user: User, shop: Shop) => {
    setCurrentUser(user);
    setCurrentShop(shop);
  };

  const handleLogoutFull = () => {
    setCurrentUser(null);
    setCurrentShop(null);
    setIsLoaded(false);
    setProducts([]);
    setTasks([]);
    setNotes([]);
    setIsLogoutConfirmOpen(false);
  };

  const handleChangeShop = () => {
    setCurrentShop(null);
    setIsLoaded(false);
  };

  // Helper to add log entry
  const addLogEntry = (
    productName: string, 
    category: string, 
    reason: LogEntry['reason'], 
    details?: string
  ) => {
    if (!currentUser) return;
    const entry: LogEntry = {
        id: Date.now().toString(),
        productName,
        category,
        location: '',
        locationName: '',
        reason,
        removedAt: Date.now(),
        addedAt: Date.now(),
        userId: currentUser.id,
        userName: currentUser.name,
        actionDetails: details
      };
      setHistory(prev => [entry, ...prev].slice(0, 100));
  };

  // --- Actions ---

  // Inventory Actions
  const handleWriteOffRequest = (product: Product, isAuditConfirmation = false) => {
    if (isAuditConfirmation) {
      alert(`Продукт ${product.name} подтвержден!`);
    } else {
      setProductToDelete(product);
    }
  };

  const confirmWriteOff = () => {
    if (!productToDelete || !currentUser) return;

    setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
    const zone = zones.find(z => z.id === productToDelete.location);

    const entry: LogEntry = {
      id: Date.now().toString(),
      productName: productToDelete.name,
      category: productToDelete.category,
      location: productToDelete.location,
      locationName: zone ? zone.label : 'Неизвестно',
      reason: 'manual', 
      removedAt: Date.now(),
      addedAt: productToDelete.addedAt,
      isDefrosted: productToDelete.isDefrosted,
      userId: currentUser.id,
      userName: currentUser.name
    };
    setHistory(prev => [entry, ...prev].slice(0, 100));
    setProductToDelete(null);
  };

  const addProduct = (product: Product) => {
    setProducts(prev => [...prev, product]);
    setActiveTab('inventory');
  };

  const addZone = (zone: Zone) => setZones(prev => [...prev, zone]);
  const deleteZone = (id: string) => setZones(prev => prev.filter(z => z.id !== id));
  
  const addCategory = (cat: Category) => setCategories(prev => [...prev, cat]);
  const deleteCategory = (id: string) => setCategories(prev => prev.filter(c => c.id !== id));

  // --- Planner Actions ---

  const handleAddTask = (text: string, date: string) => {
      if (!currentUser) return;
      const newTask: Task = {
          id: Date.now().toString(),
          text,
          isCompleted: false,
          date,
          createdAt: Date.now(),
          createdBy: currentUser.name
      };
      setTasks(prev => [...prev, newTask]);
      addLogEntry(text, 'Задача', 'task', 'Создана задача');
  };

  const handleToggleTask = (id: string) => {
      const task = tasks.find(t => t.id === id);
      if (task) {
          const newStatus = !task.isCompleted;
          setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: newStatus } : t));
          addLogEntry(task.text, 'Задача', 'task', newStatus ? 'Выполнена' : 'Возвращена в работу');
      }
  };

  const confirmDeleteItem = () => {
      if (!deletingItem) return;
      if (deletingItem.type === 'task') {
          const task = tasks.find(t => t.id === deletingItem.id);
          setTasks(prev => prev.filter(t => t.id !== deletingItem.id));
          addLogEntry(task?.text || 'Задача', 'Задача', 'task', 'Удалена');
      } else {
          setNotes(prev => prev.filter(n => n.id !== deletingItem.id));
          addLogEntry('Заметка', 'Заметка', 'note', 'Удалена');
      }
      setDeletingItem(null);
  };

  const confirmEditItem = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingItem) return;
      if (editingItem.type === 'task') {
          setTasks(prev => prev.map(t => t.id === editingItem.id ? { ...t, text: editingItem.text } : t));
      } else {
          setNotes(prev => prev.map(n => n.id === editingItem.id ? { ...n, text: editingItem.text } : n));
      }
      setEditingItem(null);
  };

  const handleAddNote = (text: string, date: string) => {
    if (!currentUser) return;
    const newNote: Note = {
        id: Date.now().toString(),
        text,
        date,
        createdAt: Date.now(),
        createdBy: currentUser.name
    };
    setNotes(prev => [...prev, newNote]);
    addLogEntry('Новая заметка', 'Заметка', 'note', 'Создана заметка');
  };

  // Derived state for Dashboard
  const expiringCount = useMemo(() => 
    products.filter(p => getTimeRemaining(p.expiresAt).status === 'warning').length, 
  [products]);

  const expiredCount = useMemo(() => 
    products.filter(p => getTimeRemaining(p.expiresAt).status === 'expired').length, 
  [products]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => a.expiresAt - b.expiresAt);
  }, [products]);


  // If not authenticated, show AuthFlow
  if (!currentUser || !currentShop) {
    return (
      <AuthFlow 
        onComplete={handleAuthComplete} 
        initialUser={currentUser} 
        onCancelShopChange={currentUser ? () => window.location.reload() : undefined} 
      />
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 shadow-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-3">
             <div className="flex-1">
               <h1 className="text-xl font-bold tracking-tight text-amber-500 flex items-center gap-2">
                 Baggins Coffee
               </h1>
               <div className="flex items-center gap-2 mt-1">
                 <p className="text-xs text-slate-300 bg-slate-800 px-2 py-1 rounded truncate max-w-[150px]">{currentShop.name}</p>
                 <button 
                  onClick={handleChangeShop}
                  className="text-[10px] text-amber-400 hover:text-amber-300 underline underline-offset-2"
                >
                  Сменить кофейню
                </button>
               </div>
             </div>

             <div className="text-right flex flex-col items-end">
                <div className="flex items-center gap-2">
                  {/* Global Audit Button */}
                  <button 
                    onClick={() => setIsAuditModalOpen(true)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-amber-400 transition-colors"
                    title="Журнал действий"
                  >
                    <IconHistory />
                  </button>
                  <span className="text-sm font-bold ml-1">{currentUser.name}</span>
                  <button 
                    onClick={() => setIsLogoutConfirmOpen(true)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                    title="Выйти из аккаунта"
                  >
                    <IconLogout />
                  </button>
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">{currentUser.role === 'manager' ? 'Управляющий' : 'Бариста'}</div>
             </div>
          </div>
          
          <div className="flex gap-2 text-xs font-mono bg-slate-800 px-3 py-1 rounded-md w-fit">
            <span className={expiredCount > 0 ? "text-rose-400 font-bold" : "text-emerald-400"}>
              {expiredCount} просроч.
            </span>
            <span className="text-slate-500">|</span>
            <span className={expiringCount > 0 ? "text-amber-400" : "text-slate-400"}>
              {expiringCount} скорого
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 max-w-4xl mx-auto w-full pb-24">
        
        {/* DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <StatsCard 
                title="Всего позиций" 
                value={products.length} 
                icon={<IconList />} 
                colorClass="bg-white border-slate-200" 
              />
              <StatsCard 
                title="Истекают скоро" 
                value={expiringCount} 
                icon={<IconAlert />} 
                colorClass={expiringCount > 0 ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-white border-slate-200"} 
              />
              <StatsCard 
                title="Просрочено" 
                value={expiredCount} 
                icon={<span className="text-xl">💀</span>} 
                colorClass={expiredCount > 0 ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-white border-slate-200"} 
              />
              <button 
                onClick={() => setIsAuditModalOpen(true)}
                className="p-4 rounded-xl shadow-sm border border-slate-200 bg-white flex flex-col justify-center items-center active:scale-95 transition-transform"
              >
                <div className="p-2 bg-slate-100 rounded-lg mb-2 text-slate-600"><IconHistory /></div>
                <span className="text-sm font-medium">История</span>
              </button>
            </div>

            {expiredCount > 0 && (
              <div className="animate-pulse bg-rose-100 border border-rose-200 rounded-xl p-4">
                <h3 className="text-rose-800 font-bold flex items-center gap-2">
                  <IconAlert /> Внимание: Есть просрочка!
                </h3>
                <p className="text-sm text-rose-700 mt-1">Необходимо списать {expiredCount} позиций.</p>
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-3">Ближайшие сроки</h2>
              <div className="space-y-3">
                {sortedProducts.slice(0, 5).map(p => (
                  <ProductItem 
                    key={p.id} 
                    product={p} 
                    zone={zones.find(z => z.id === p.location)}
                    onWriteOff={(p) => handleWriteOffRequest(p)} 
                  />
                ))}
                {products.length === 0 && (
                  <div className="text-center py-10 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
                    Холодильник пуст. <br/> Добавьте продукты.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* INVENTORY LIST VIEW */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
               <div className="px-3 py-1 bg-slate-800 text-white rounded-full text-sm whitespace-nowrap">Все зоны</div>
               {zones.map(z => (
                 <div key={z.id} className="px-3 py-1 bg-white border border-slate-200 text-slate-600 rounded-full text-sm whitespace-nowrap">
                   {z.emoji} {z.label}
                 </div>
               ))}
            </div>
            <div className="space-y-3">
              {sortedProducts.map(p => (
                <ProductItem 
                    key={p.id} 
                    product={p} 
                    zone={zones.find(z => z.id === p.location)}
                    onWriteOff={(p) => handleWriteOffRequest(p)} 
                  />
              ))}
               {products.length === 0 && (
                  <div className="text-center py-10 text-slate-400">
                    Список пуст
                  </div>
                )}
            </div>
          </div>
        )}

        {/* ADD PRODUCT VIEW */}
        {activeTab === 'add' && (
          <AddProductForm 
            onAdd={addProduct} 
            onCancel={() => setActiveTab('dashboard')} 
            zones={zones} 
            categories={categories}
          />
        )}

        {/* PLANNER (TASKS & NOTES) VIEW */}
        {activeTab === 'planner' && (
          <PlannerView 
            tasks={tasks}
            notes={notes}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={(id) => setDeletingItem({ type: 'task', id })}
            onEditTask={(id, text) => setEditingItem({ type: 'task', id, text })}
            onAddNote={handleAddNote}
            onDeleteNote={(id) => setDeletingItem({ type: 'note', id })}
            onEditNote={(id, text) => setEditingItem({ type: 'note', id, text })}
          />
        )}

        {/* STORAGE ZONES & CATEGORIES VIEW */}
        {activeTab === 'zones' && (
          <WarehouseView 
            zones={zones} 
            onAddZone={addZone} 
            onDeleteZone={deleteZone}
            categories={categories}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
            products={products}
            onWriteOff={handleWriteOffRequest}
          />
        )}

        {/* AUDIT MODE VIEW */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
             <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 mb-4 text-sm text-amber-900">
               <strong>Режим Инвентаризации</strong><br/>
               Проверяйте наличие и сроки. Нажимайте "Подтвердить", если продукт в порядке.
             </div>
             {sortedProducts.map(p => (
                <ProductItem 
                  key={p.id} 
                  product={p} 
                  zone={zones.find(z => z.id === p.location)}
                  onWriteOff={(p) => handleWriteOffRequest(p, true)} 
                  isAuditMode={true} 
                />
              ))}
          </div>
        )}
      </main>

      {/* MODALS */}
      
      {/* 1. Global Audit History Modal */}
      {isAuditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
             <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2"><IconHistory /> Журнал действий</h2>
                    <button onClick={() => setIsAuditModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-200 text-slate-500 hover:bg-slate-300 flex items-center justify-center">×</button>
                </div>
                <div className="overflow-y-auto p-4 flex-1">
                    {history.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 border border-dashed border-slate-200 rounded-xl">История пуста</div>
                    ) : (
                        <div className="space-y-3">
                            {history.map(entry => (
                                <div key={entry.id} className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm text-sm">
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="font-bold text-slate-700">{entry.productName}</div>
                                        <div className="text-[10px] text-slate-400">{formatDateTime(entry.removedAt)}</div>
                                    </div>
                                    <div className="flex gap-2 mb-1">
                                         <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                             entry.reason === 'task' ? 'bg-blue-50 text-blue-600' :
                                             entry.reason === 'note' ? 'bg-amber-50 text-amber-600' :
                                             'bg-rose-50 text-rose-600'
                                         }`}>
                                             {entry.reason === 'task' ? 'ЗАДАЧА' : entry.reason === 'note' ? 'ЗАМЕТКА' : 'СПИСАНИЕ'}
                                         </span>
                                         <span className="text-xs text-slate-500">{entry.category}</span>
                                    </div>
                                    {entry.actionDetails && (
                                        <div className="bg-slate-50 p-2 rounded text-slate-600 text-xs mb-2">
                                            {entry.actionDetails}
                                        </div>
                                    )}
                                    <div className="text-[10px] text-slate-400 font-medium">
                                        Автор: {entry.userName}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50">
                    <button 
                        onClick={() => {
                            if(window.confirm('Очистить всю историю?')) {
                                setHistory([]);
                                setIsAuditModalOpen(false);
                            }
                        }}
                        className="w-full py-3 text-rose-500 font-medium hover:bg-rose-50 rounded-xl transition-colors"
                    >
                        Очистить историю
                    </button>
                </div>
             </div>
          </div>
      )}

      {/* 2. Edit Item Modal */}
      {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                  <h3 className="font-bold text-lg mb-4">Редактировать {editingItem.type === 'task' ? 'задачу' : 'заметку'}</h3>
                  <form onSubmit={confirmEditItem}>
                      <textarea 
                        autoFocus
                        value={editingItem.text} 
                        onChange={e => setEditingItem({...editingItem, text: e.target.value})}
                        className="w-full p-3 border rounded-xl mb-4 min-h-[100px] outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <div className="flex gap-3">
                          <button type="button" onClick={() => setEditingItem(null)} className="flex-1 py-3 text-slate-500 bg-slate-100 rounded-xl font-medium">Отмена</button>
                          <button type="submit" className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-bold shadow-lg">Сохранить</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* 3. Confirmation Modals */}
      <ConfirmationModal 
        isOpen={!!productToDelete}
        title="Списание продукта"
        message={`Вы уверены, что хотите списать "${productToDelete?.name}"?`}
        confirmLabel="Списать"
        isDestructive={true}
        onConfirm={confirmWriteOff}
        onCancel={() => setProductToDelete(null)}
      />

       <ConfirmationModal 
        isOpen={isLogoutConfirmOpen}
        title="Выход из аккаунта"
        message={`Вы уверены, что хотите выйти из аккаунта "${currentUser?.name}"?`}
        confirmLabel="Выйти"
        isDestructive={true}
        onConfirm={handleLogoutFull}
        onCancel={() => setIsLogoutConfirmOpen(false)}
      />
      
      <ConfirmationModal 
          isOpen={!!deletingItem}
          title="Удаление"
          message="Вы уверены? Это действие нельзя отменить."
          confirmLabel="Удалить"
          isDestructive={true}
          onConfirm={confirmDeleteItem}
          onCancel={() => setDeletingItem(null)}
      />

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-slate-200 fixed bottom-0 w-full pb-safe z-40">
        <div className="max-w-4xl mx-auto flex justify-around p-2">
          <NavButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<IconDashboard />} 
            label="Главная" 
          />
           <NavButton 
            active={activeTab === 'inventory'} 
            onClick={() => setActiveTab('inventory')} 
            icon={<IconList />} 
            label="Список" 
          />
          <div className="relative -top-6">
            <button 
              onClick={() => setActiveTab('add')}
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg transform transition-transform active:scale-95 border-4 border-slate-50"
            >
              <IconPlus />
            </button>
          </div>
          {/* New Planner Tab */}
          <NavButton 
             active={activeTab === 'planner'}
             onClick={() => setActiveTab('planner')}
             icon={<IconCalendar />}
             label="План"
          />
           <NavButton 
            active={activeTab === 'zones'} 
            onClick={() => setActiveTab('zones')} 
            icon={<IconBox />} 
            label="Склад" 
          />
        </div>
      </nav>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-16 py-1 rounded-lg transition-colors ${active ? 'text-amber-600 bg-amber-50' : 'text-slate-400 hover:text-slate-600'}`}
  >
    {icon}
    <span className="text-[10px] font-medium mt-1">{label}</span>
  </button>
);

// --- Planner View Component ---

interface PlannerViewProps {
    tasks: Task[];
    notes: Note[];
    onAddTask: (text: string, date: string) => void;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    onEditTask: (id: string, text: string) => void;
    onAddNote: (text: string, date: string) => void;
    onDeleteNote: (id: string) => void;
    onEditNote: (id: string, text: string) => void;
}

const PlannerView: React.FC<PlannerViewProps> = ({ 
    tasks, notes, onAddTask, onToggleTask, onDeleteTask, onEditTask, onAddNote, onDeleteNote, onEditNote
}) => {
    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date();
        return d.toISOString().split('T')[0];
    });
    const [subTab, setSubTab] = useState<'tasks' | 'notes'>('tasks');
    const [newItemText, setNewItemText] = useState('');
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    const handleDateChange = (offset: number) => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + offset);
        setSelectedDate(d.toISOString().split('T')[0]);
    };
    
    const handleCalendarSelect = (d: Date) => {
        // adjust for timezone offset to keep date correct when converting to ISO string
        const offset = d.getTimezoneOffset() * 60000; 
        const localISODate = new Date(d.getTime() - offset).toISOString().split('T')[0];
        setSelectedDate(localISODate);
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newItemText.trim()) return;
        
        if (subTab === 'tasks') {
            onAddTask(newItemText, selectedDate);
        } else {
            onAddNote(newItemText, selectedDate);
        }
        setNewItemText('');
    };

    const filteredTasks = tasks.filter(t => t.date === selectedDate);
    const filteredNotes = notes.filter(n => n.date === selectedDate);
    
    // Formatting date for display
    const dateObj = new Date(selectedDate);
    const dateDisplay = dateObj.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });

    return (
        <div className="space-y-4">
            {/* Date Header */}
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <button onClick={() => handleDateChange(-1)} className="p-2 hover:bg-slate-100 rounded-full">←</button>
                <div 
                    onClick={() => setIsCalendarOpen(true)}
                    className="text-center cursor-pointer hover:bg-slate-50 px-4 py-1 rounded-lg transition-colors"
                >
                    <div className="text-xs text-slate-400 uppercase font-bold">Выбранная дата</div>
                    <div className="font-bold text-slate-800 capitalize flex items-center justify-center gap-1">
                        {dateDisplay} <span className="text-[10px] text-slate-400">▼</span>
                    </div>
                </div>
                <button onClick={() => handleDateChange(1)} className="p-2 hover:bg-slate-100 rounded-full">→</button>
            </div>
            
            <DatePickerModal 
                isOpen={isCalendarOpen} 
                onClose={() => setIsCalendarOpen(false)} 
                value={new Date(selectedDate)} 
                onChange={handleCalendarSelect} 
            />

            {/* Sub Tabs */}
            <div className="flex p-1 bg-slate-100 rounded-xl">
                <button 
                    onClick={() => setSubTab('tasks')}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${subTab === 'tasks' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
                >
                    Задачи ({filteredTasks.length})
                </button>
                <button 
                    onClick={() => setSubTab('notes')}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${subTab === 'notes' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
                >
                    Заметки ({filteredNotes.length})
                </button>
            </div>

            {/* Input Form */}
            <form onSubmit={handleAddSubmit} className="flex gap-2">
                <input 
                    type="text" 
                    value={newItemText} 
                    onChange={e => setNewItemText(e.target.value)}
                    placeholder={subTab === 'tasks' ? "Новая задача..." : "Новая заметка..."}
                    className="flex-1 p-3 border border-slate-200 rounded-xl outline-none focus:border-amber-500"
                />
                <button 
                    type="submit" 
                    className="bg-amber-500 text-white font-bold px-4 rounded-xl shadow-md active:scale-95 transition-transform"
                >
                    +
                </button>
            </form>

            {/* Content List */}
            <div className="space-y-2">
                {subTab === 'tasks' ? (
                    filteredTasks.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">Нет задач на этот день</div>
                    ) : (
                        filteredTasks.map(task => (
                            <div key={task.id} className={`flex items-center gap-3 p-3 bg-white border rounded-xl transition-all ${task.isCompleted ? 'opacity-60 bg-slate-50' : 'border-slate-200'}`}>
                                <button 
                                    onClick={() => onToggleTask(task.id)}
                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${task.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300'}`}
                                >
                                    {task.isCompleted && <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                </button>
                                <div className={`flex-1 ${task.isCompleted ? 'line-through text-slate-500' : 'text-slate-800 font-medium'}`}>
                                    {task.text}
                                </div>
                                <div className="text-[10px] text-slate-400 mr-2 shrink-0">{task.createdBy}</div>
                                <div className="flex gap-1 shrink-0">
                                    <button onClick={() => onEditTask(task.id, task.text)} className="p-2 text-slate-400 hover:text-amber-500"><IconPencil /></button>
                                    <button onClick={() => onDeleteTask(task.id)} className="p-2 text-slate-400 hover:text-rose-500"><IconTrash /></button>
                                </div>
                            </div>
                        ))
                    )
                ) : (
                    filteredNotes.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">Нет заметок на этот день</div>
                    ) : (
                        filteredNotes.map(note => (
                            <div key={note.id} className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl relative group">
                                <p className="text-slate-800 whitespace-pre-wrap">{note.text}</p>
                                <div className="flex justify-between items-end mt-2">
                                    <span className="text-[10px] text-yellow-600/60 font-medium">✍️ {note.createdBy}</span>
                                    <div className="flex gap-2">
                                        <button onClick={() => onEditNote(note.id, note.text)} className="text-yellow-500 hover:text-yellow-700 font-medium text-xs">Ред.</button>
                                        <button onClick={() => onDeleteNote(note.id)} className="text-yellow-500 hover:text-rose-500 font-medium text-xs">Удалить</button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )
                )}
            </div>
        </div>
    );
};

// --- Warehouse (Zones & Categories) Manager Component ---
interface WarehouseViewProps {
  zones: Zone[];
  onAddZone: (z: Zone) => void;
  onDeleteZone: (id: string) => void;
  categories: Category[];
  onAddCategory: (c: Category) => void;
  onDeleteCategory: (id: string) => void;
  products: Product[];
  onWriteOff: (p: Product) => void;
}

const WarehouseView: React.FC<WarehouseViewProps> = ({ 
  zones, onAddZone, onDeleteZone, 
  categories, onAddCategory, onDeleteCategory,
  products, onWriteOff
}) => {
  const [view, setView] = useState<'list' | 'zone_detail'>('list');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  // -- Add Zone State --
  const [isAddingZone, setIsAddingZone] = useState(false);
  const [newZoneLabel, setNewZoneLabel] = useState('');
  const [newZoneEmoji, setNewZoneEmoji] = useState('📦');
  const [newZoneColorIdx, setNewZoneColorIdx] = useState(0);

  // -- Add Category State --
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [newCatLabel, setNewCatLabel] = useState('');

  const handleZoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneLabel) return;
    const color = ZONE_COLORS[newZoneColorIdx];
    onAddZone({
      id: Date.now().toString(),
      label: newZoneLabel,
      emoji: newZoneEmoji,
      colorBg: color.bg,
      colorText: color.text,
      isSystem: false
    });
    setNewZoneLabel('');
    setNewZoneEmoji('📦');
    setIsAddingZone(false);
  };

  const handleCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel) return;
    onAddCategory({
      id: Date.now().toString(),
      label: newCatLabel,
      isSystem: false
    });
    setNewCatLabel('');
    setIsAddingCat(false);
  };

  const openZone = (id: string) => {
    setSelectedZoneId(id);
    setView('zone_detail');
  };

  const zoneProducts = selectedZoneId ? products.filter(p => p.location === selectedZoneId) : [];
  const activeZone = zones.find(z => z.id === selectedZoneId);

  if (view === 'zone_detail' && activeZone) {
    return (
      <div className="space-y-4">
         <button onClick={() => setView('list')} className="text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2">
            ← Назад к списку
         </button>
         <div className={`p-6 rounded-2xl ${activeZone.colorBg} ${activeZone.colorText} border border-white/20 shadow-sm flex items-center gap-4`}>
             <div className="text-4xl">{activeZone.emoji}</div>
             <div>
                <h2 className="text-2xl font-bold">{activeZone.label}</h2>
                <p className="opacity-80 font-medium">{zoneProducts.length} позиций</p>
             </div>
         </div>
         
         <div className="space-y-3 mt-4">
            {zoneProducts.length === 0 ? (
                <div className="text-center py-12 text-slate-400 border border-dashed border-slate-300 rounded-xl">
                    В этой зоне пока пусто
                </div>
            ) : (
                zoneProducts.sort((a,b) => a.expiresAt - b.expiresAt).map(p => (
                    <ProductItem 
                        key={p.id} 
                        product={p} 
                        zone={activeZone}
                        onWriteOff={onWriteOff}
                    />
                ))
            )}
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* ZONES SECTION */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">🏗️</span> Зоны хранения
          </h2>
          <button 
            onClick={() => setIsAddingZone(!isAddingZone)}
            className="bg-slate-800 text-white text-xs px-3 py-2 rounded-lg font-bold hover:bg-slate-700"
          >
            {isAddingZone ? 'Отмена' : '+ Зона'}
          </button>
        </div>

        {isAddingZone && (
          <form onSubmit={handleZoneSubmit} className="bg-white p-4 rounded-xl border border-slate-200 mb-4 shadow-sm">
            <div className="space-y-3">
              <input type="text" value={newZoneLabel} onChange={e => setNewZoneLabel(e.target.value)} placeholder="Название зоны" className="w-full p-2 border rounded-lg text-sm" required />
              <div className="flex gap-2">
                 <input type="text" value={newZoneEmoji} onChange={e => setNewZoneEmoji(e.target.value)} placeholder="Emoji" className="w-16 p-2 border rounded-lg text-center" maxLength={2} required />
                 <div className="flex-1 flex flex-wrap gap-1 items-center bg-slate-50 p-1 rounded-lg">
                    {ZONE_COLORS.slice(0, 7).map((c, idx) => (
                      <button key={idx} type="button" onClick={() => setNewZoneColorIdx(idx)} className={`w-6 h-6 rounded-full ${c.bg} border ${newZoneColorIdx === idx ? 'border-slate-800 scale-110' : 'border-transparent'}`} />
                    ))}
                 </div>
              </div>
              <button type="submit" className="w-full bg-amber-500 text-white font-bold py-2 rounded-lg text-sm">Создать зону</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 gap-2">
          {zones.map(zone => (
            <div key={zone.id} className="bg-white p-1 pr-2 rounded-xl border border-slate-200 flex items-center justify-between group hover:border-amber-300 transition-colors">
              <div 
                onClick={() => openZone(zone.id)} 
                className="flex items-center gap-3 flex-1 cursor-pointer p-2"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${zone.colorBg} ${zone.colorText}`}>
                  {zone.emoji}
                </div>
                <div>
                  <div className="font-semibold text-slate-800">{zone.label}</div>
                  <div className="text-[10px] text-slate-400 font-medium">
                     {products.filter(p => p.location === zone.id).length} товаров
                  </div>
                </div>
              </div>
              {!zone.isSystem && (
                <button 
                  onClick={() => { if(window.confirm(`Удалить зону "${zone.label}"?`)) onDeleteZone(zone.id); }}
                  className="text-slate-300 hover:text-rose-500 p-2"
                >
                  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                </button>
              )}
               {zone.isSystem && <div className="p-2 opacity-0"></div>}
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="border-t border-slate-200 pt-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">🏷️</span> Категории
          </h2>
          <button 
            onClick={() => setIsAddingCat(!isAddingCat)}
            className="bg-slate-800 text-white text-xs px-3 py-2 rounded-lg font-bold hover:bg-slate-700"
          >
            {isAddingCat ? 'Отмена' : '+ Категория'}
          </button>
        </div>

        {isAddingCat && (
          <form onSubmit={handleCatSubmit} className="bg-white p-4 rounded-xl border border-slate-200 mb-4 shadow-sm">
             <div className="flex gap-2">
                <input type="text" value={newCatLabel} onChange={e => setNewCatLabel(e.target.value)} placeholder="Название категории" className="flex-1 p-2 border rounded-lg text-sm" required />
                <button type="submit" className="bg-amber-500 text-white font-bold px-4 rounded-lg text-sm">OK</button>
             </div>
          </form>
        )}

        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <div key={cat.id} className="flex items-center gap-2 bg-white pl-3 pr-1 py-1.5 rounded-full border border-slate-200 text-sm font-medium text-slate-700 shadow-sm">
              <span>{cat.label}</span>
              {!cat.isSystem && (
                <button 
                   onClick={() => { if(window.confirm(`Удалить категорию "${cat.label}"?`)) onDeleteCategory(cat.id); }}
                   className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-rose-100 hover:text-rose-500"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

// --- Sub-component for adding products ---

const AddProductForm: React.FC<{ onAdd: (p: Product) => void, onCancel: () => void, zones: Zone[], categories: Category[] }> = ({ onAdd, onCancel, zones, categories }) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState<LocationType>(zones[0]?.id || 'fridge');
  const [category, setCategory] = useState<string>(categories[0]?.label || '');
  const [isDefrosted, setIsDefrosted] = useState(false);
  
  // Initialize start date (round to hour)
  const [startDateTime, setStartDateTime] = useState(() => {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    return toInputDateTime(d.getTime());
  });

  // Duration State
  const [durationDays, setDurationDays] = useState(1);
  const [durationHours, setDurationHours] = useState(0);

  // Derived End Date
  const [endDateTime, setEndDateTime] = useState('');

  // Update End Date whenever Start Date or Duration changes
  useEffect(() => {
    if (!startDateTime) return;
    const start = new Date(startDateTime).getTime();
    const durationMs = (durationDays * 24 * 60 * 60 * 1000) + (durationHours * 60 * 60 * 1000);
    const end = start + durationMs;
    setEndDateTime(toInputDateTime(end));
  }, [startDateTime, durationDays, durationHours]);

  const handlePreset = (preset: Preset) => {
    setName(preset.name);
    
    // Check if preset location exists in current zones
    const exists = zones.find(z => z.id === preset.defaultLocation);
    setLocation(exists ? preset.defaultLocation : zones[0].id);
    
    // Check if category exists or set directly
    setCategory(preset.category);
    
    const days = Math.floor(preset.hoursToAdd / 24);
    const hours = preset.hoursToAdd % 24;
    setDurationDays(days);
    setDurationHours(hours);
    
    const d = new Date();
    d.setMinutes(0, 0, 0);
    setStartDateTime(toInputDateTime(d.getTime()));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const addedAt = new Date(startDateTime).getTime();
    const expiresAt = new Date(endDateTime).getTime();

    if (expiresAt <= addedAt) {
      alert("Дата окончания должна быть позже даты начала!");
      return;
    }

    const newProduct: Product = {
      id: Date.now().toString(),
      name,
      location,
      category: category || 'Общее',
      addedAt,
      expiresAt,
      quantity: 1,
      unit: 'шт',
      isDefrosted
    };

    onAdd(newProduct);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold mb-4">Добавить продукт</h2>
      
      {/* Quick Presets */}
      <div className="mb-6">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Быстрый выбор</label>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePreset(preset)}
              className="text-left p-2 bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 rounded-lg text-sm transition-colors"
            >
              <div className="font-medium text-slate-800">{preset.name}</div>
              <div className="text-xs text-slate-500">+{preset.hoursToAdd}ч • {preset.category}</div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Название</label>
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none transition-all"
            placeholder="Например: Молоко Пармалат"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Зона хранения</label>
            <select 
              value={location}
              onChange={e => setLocation(e.target.value as LocationType)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none"
            >
              {zones.map(z => <option key={z.id} value={z.id}>{z.emoji} {z.label}</option>)}
            </select>
          </div>
           <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Категория</label>
            <select 
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none"
            >
               {categories.map(c => <option key={c.id} value={c.label}>{c.label}</option>)}
            </select>
          </div>
        </div>

        {/* Defrosting Toggle */}
        <div className="flex items-center justify-between p-3 bg-cyan-50 border border-cyan-100 rounded-lg">
           <div className="flex items-center gap-2">
             <span className="text-xl">❄️</span>
             <span className="text-sm font-medium text-cyan-900">Дефростация</span>
           </div>
           <label className="relative inline-flex items-center cursor-pointer">
             <input type="checkbox" checked={isDefrosted} onChange={e => setIsDefrosted(e.target.checked)} className="sr-only peer" />
             <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
           </label>
        </div>

        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
          <div>
            <DateTimePicker 
              label="Дата производства / открытия"
              value={startDateTime}
              onChange={setStartDateTime}
            />
          </div>

          <div className="border-t border-slate-200 pt-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Срок годности (прибавить к дате)
            </label>
            <div className="grid grid-cols-2 gap-4">
              {/* Days Counter */}
              <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-slate-300">
                <span className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Дни</span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setDurationDays(Math.max(0, durationDays - 1))} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">-</button>
                  <span className="text-xl font-bold w-8 text-center">{durationDays}</span>
                  <button type="button" onClick={() => setDurationDays(durationDays + 1)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">+</button>
                </div>
              </div>

              {/* Hours Counter */}
              <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-slate-300">
                <span className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Часы</span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setDurationHours(Math.max(0, durationHours - 1))} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">-</button>
                  <span className="text-xl font-bold w-8 text-center">{durationHours}</span>
                  <button type="button" onClick={() => setDurationHours(durationHours + 1)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-bold text-slate-600">+</button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 opacity-70 pointer-events-none">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Итого годен до
            </label>
            <input 
              type="datetime-local" 
              value={endDateTime}
              readOnly
              className="w-full p-3 bg-slate-100 text-slate-600 border border-slate-300 rounded-lg outline-none"
            />
          </div>
        </div>

        <div className="pt-4 flex gap-3">
          <button 
            type="button" 
            onClick={onCancel}
            className="flex-1 py-3 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors"
          >
            Отмена
          </button>
          <button 
            type="submit" 
            className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 active:scale-95 transition-all"
          >
            Добавить
          </button>
        </div>
      </form>
    </div>
  );
};

export default App;
