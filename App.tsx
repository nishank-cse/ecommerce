
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  ShoppingBag, Search, Menu, X, Star, Sparkles, Send, Trash2, 
  ChevronRight, CreditCard, ShieldCheck, CheckCircle2, ArrowLeft, 
  Loader2, Image as ImageIcon, User as UserIcon, LogOut, LogIn, UserPlus,
  AlertCircle, Smartphone, Wallet
} from 'lucide-react';
import { PRODUCTS, CATEGORIES } from './constants';
import { Product, Category, CartItem, ChatMessage, AppView, OrderDetails, User } from './types';
import { getFashionAdvice } from './geminiService';

// --- Auth Helpers & Mock DB ---

const MOCK_DB_KEY = 'vogue_users_db';
const SESSION_KEY = 'vogue_session';

const getMockDB = (): User[] => {
  const data = localStorage.getItem(MOCK_DB_KEY);
  return data ? JSON.parse(data) : [];
};

const saveToMockDB = (user: User) => {
  const db = getMockDB();
  db.push(user);
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
};

const ImageWithFallback = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [error, setError] = useState(false);
  
  if (error || !src) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        <ImageIcon className="text-gray-300" size={32} />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={className} 
      onError={() => setError(true)}
      loading="lazy"
    />
  );
};

// --- Sub-components ---

const Navbar = ({ 
  cartCount, 
  onOpenCart, 
  onCategoryChange, 
  activeCategory,
  onLogoClick,
  user,
  onLoginClick,
  onLogout
}: { 
  cartCount: number; 
  onOpenCart: () => void;
  onCategoryChange: (c: Category) => void;
  activeCategory: Category;
  onLogoClick: () => void;
  user: User | null;
  onLoginClick: () => void;
  onLogout: () => void;
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 md:px-8 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h1 className="text-2xl font-serif font-bold tracking-tighter cursor-pointer text-gray-500" onClick={onLogoClick}>
            VOGUE
          </h1>
          <div className="hidden md:flex gap-6">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                className={`text-sm font-medium transition-colors ${activeCategory === cat ? 'text-indigo-600' : 'text-gray-500 hover:text-black'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-5">
          <div className="relative">
            <button 
              onClick={user ? () => setIsUserMenuOpen(!isUserMenuOpen) : onLoginClick}
              className="flex items-center gap-2 p-2 text-gray-500 hover:text-black transition-colors"
            >
              <UserIcon size={20} />
              {user && <span className="hidden md:inline text-xs font-bold uppercase tracking-widest">{user.firstName}</span>}
            </button>
            
            {isUserMenuOpen && user && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden animate-slide-up">
                <div className="p-4 border-b bg-gray-50">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Signed in as</p>
                  <p className="text-sm font-medium truncate">{user.email}</p>
                </div>
                <button 
                  onClick={() => { onLogout(); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-2 p-4 text-sm text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={onOpenCart}
            className="relative p-2 text-gray-500 hover:text-black transition-colors"
          >
            <ShoppingBag size={22} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
          <button className="md:hidden p-2">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </nav>
  );
};

const AuthModal = ({ isOpen, onClose, onAuthSuccess }: { isOpen: boolean, onClose: () => void, onAuthSuccess: (u: User) => void }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });

  useEffect(() => {
    if (!isOpen) {
      setMode('login');
      setError(null);
      setFormData({ email: '', password: '', firstName: '', lastName: '' });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);

    setTimeout(() => {
      const db = getMockDB();
      
      if (mode === 'login') {
        const user = db.find(u => u.email.toLowerCase() === formData.email.toLowerCase());
        if (user) {
          onAuthSuccess(user);
          localStorage.setItem(SESSION_KEY, JSON.stringify(user));
          onClose();
        } else {
          setError('Invalid email or password. Please try again.');
        }
      } else {
        const exists = db.some(u => u.email.toLowerCase() === formData.email.toLowerCase());
        if (exists) {
          setError('An account with this email already exists.');
        } else {
          const newUser: User = {
            id: `USR-${Math.random().toString(36).substr(2, 9)}`,
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName
          };
          saveToMockDB(newUser);
          onAuthSuccess(newUser);
          localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
          onClose();
        }
      }
      setIsProcessing(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-8 md:p-12 animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X size={20} />
        </button>
        
        <div className="text-center mb-10">
          <h2 className="text-3xl font-serif font-bold mb-2 tracking-tighter text-gray-400">VOGUE</h2>
          <p className="text-gray-500 text-sm">
            {mode === 'login' ? 'Sign in to your account' : 'Create your fashion profile'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-xs flex items-center gap-3 animate-slide-up">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'signup' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">First Name</label>
                <input 
                  required 
                  type="text" 
                  className="w-full border-gray-200 rounded-lg p-3 text-sm focus:ring-black focus:border-black transition-all"
                  value={formData.firstName}
                  onChange={e => setFormData({...formData, firstName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">Last Name</label>
                <input 
                  required 
                  type="text" 
                  className="w-full border-gray-200 rounded-lg p-3 text-sm focus:ring-black focus:border-black transition-all"
                  value={formData.lastName}
                  onChange={e => setFormData({...formData, lastName: e.target.value})}
                />
              </div>
            </div>
          )}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">Email Address</label>
            <input 
              required 
              type="email" 
              className="w-full border-gray-200 rounded-lg p-3 text-sm focus:ring-black focus:border-black transition-all"
              placeholder="alexandra@vogue.com"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">Password</label>
            <input 
              required 
              type="password" 
              className="w-full border-gray-200 rounded-lg p-3 text-sm focus:ring-black focus:border-black transition-all"
              placeholder="••••••••"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isProcessing}
            className="w-full bg-black text-white py-4 rounded-full font-bold hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 disabled:bg-gray-400"
          >
            {isProcessing ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              mode === 'login' ? <><LogIn size={18} /> Sign In</> : <><UserPlus size={18} /> Create Account</>
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t text-center">
          <p className="text-xs text-gray-500 mb-4">
            {mode === 'login' ? 'New to VOGUE?' : 'Already have an account?'}
          </p>
          <button 
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-sm font-bold underline hover:text-indigo-600 transition-colors"
          >
            {mode === 'login' ? 'Create an Account' : 'Sign in Instead'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ProductCard: React.FC<{ 
  product: Product; 
  onAddToCart: (p: Product) => void; 
  onSelect: (p: Product) => void;
}> = ({ product, onAddToCart, onSelect }) => (
  <div className="group cursor-pointer" onClick={() => onSelect(product)}>
    <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 rounded-lg mb-4">
      <ImageWithFallback 
        src={product.image} 
        alt={product.name} 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onAddToCart(product);
        }}
        className="absolute bottom-4 left-4 right-4 bg-white py-3 rounded shadow-lg opacity-0 translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-black hover:text-white font-medium text-sm"
      >
        Quick Add
      </button>
    </div>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{product.category}</p>
        <h3 className="font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">{product.name}</h3>
      </div>
      <p className="font-semibold text-gray-900">${product.price}</p>
    </div>
  </div>
);

const CartDrawer = ({ 
  isOpen, 
  onClose, 
  cart, 
  onRemove, 
  onUpdateQty,
  onCheckout
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  cart: CartItem[];
  onRemove: (id: string, size: string) => void;
  onUpdateQty: (id: string, size: string, delta: number) => void;
  onCheckout: () => void;
}) => {
  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl transition-transform duration-500 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-xl font-serif font-bold">Shopping Bag ({cart.length})</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <ShoppingBag size={48} className="mb-4 opacity-20" />
                <p>Your bag is empty.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} className="flex gap-4">
                  <div className="w-24 h-32 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                    <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h4 className="font-medium text-sm">{item.name}</h4>
                      <button onClick={() => onRemove(item.id, item.selectedSize)}><Trash2 size={16} className="text-gray-400 hover:text-red-500" /></button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Size: {item.selectedSize}</p>
                    <div className="flex justify-between items-end mt-4">
                      <div className="flex items-center border rounded">
                        <button onClick={() => onUpdateQty(item.id, item.selectedSize, -1)} className="px-2 py-1 hover:bg-gray-100">-</button>
                        <span className="px-3 text-sm">{item.quantity}</span>
                        <button onClick={() => onUpdateQty(item.id, item.selectedSize, 1)} className="px-2 py-1 hover:bg-gray-100">+</button>
                      </div>
                      <p className="font-semibold text-sm">${item.price * item.quantity}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 border-t bg-gray-50">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-500">Subtotal</span>
              <span className="text-2xl font-serif font-bold">${total}</span>
            </div>
            <button 
              onClick={onCheckout}
              disabled={cart.length === 0}
              className="w-full bg-black text-white py-4 rounded-full font-bold hover:bg-indigo-600 transition-colors disabled:opacity-50 disabled:hover:bg-black"
            >
              Checkout Now
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

const CheckoutPage = ({ cart, onBack, onComplete, user }: { cart: CartItem[], onBack: () => void, onComplete: (details: OrderDetails) => void, user: User | null }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paytm' | 'upi'>('card');
  
  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const [formData, setFormData] = useState({
    email: user?.email || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    address: '',
    city: '',
    zip: '',
    cardNumber: '',
    expiry: '',
    cvc: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    if (paymentMethod === 'card') {
      setProcessingStatus('Verifying secure connection...');
      setTimeout(() => {
        setProcessingStatus('Authorizing payment...');
        setTimeout(finalize, 1500);
      }, 1000);
    } else {
      const gateway = paymentMethod === 'paytm' ? 'Paytm' : 'UPI Gateway';
      setProcessingStatus(`Redirecting to ${gateway}...`);
      setTimeout(() => {
        setProcessingStatus('Awaiting payment verification...');
        setTimeout(finalize, 2500);
      }, 1500);
    }
  };

  const finalize = () => {
    onComplete({
      id: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      items: [...cart],
      total: total,
      paymentMethod: paymentMethod.toUpperCase(),
      customer: {
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName
      },
      date: new Date()
    });
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-white animate-slide-up">
      {/* Processing Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center p-8 text-center animate-slide-up">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
            <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" size={32} />
          </div>
          <h3 className="text-2xl font-serif font-bold mb-2">Secure Transaction in Progress</h3>
          <p className="text-gray-500 animate-pulse">{processingStatus}</p>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-500 hover:text-black mb-12 transition-colors">
          <ArrowLeft size={16} /> Back to Shopping
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-serif font-bold mb-10">Checkout</h2>
            
            <form onSubmit={handleSubmit} className="space-y-12">
              {/* Step 1: Contact */}
              <section>
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-[10px]">1</span>
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <input 
                    required 
                    type="email" 
                    placeholder="Email Address" 
                    className="w-full border-gray-200 rounded-lg p-4 focus:ring-black focus:border-black"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </section>

              {/* Step 2: Shipping */}
              <section>
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-[10px]">2</span>
                  Shipping Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <input required placeholder="First Name" className="border-gray-200 rounded-lg p-4" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
                  <input required placeholder="Last Name" className="border-gray-200 rounded-lg p-4" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                  <input required placeholder="Address" className="col-span-2 border-gray-200 rounded-lg p-4" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                  <input required placeholder="City" className="border-gray-200 rounded-lg p-4" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                  <input required placeholder="ZIP / Postal Code" className="border-gray-200 rounded-lg p-4" value={formData.zip} onChange={e => setFormData({...formData, zip: e.target.value})} />
                </div>
              </section>

              {/* Step 3: Payment */}
              <section>
                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-[10px]">3</span>
                  Payment Method
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <button 
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex flex-col items-center gap-3 p-6 border rounded-xl transition-all ${paymentMethod === 'card' ? 'border-indigo-600 bg-indigo-50/30' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    <CreditCard size={24} className={paymentMethod === 'card' ? 'text-indigo-600' : 'text-gray-400'} />
                    <span className="text-xs font-bold uppercase tracking-widest">Credit Card</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => setPaymentMethod('paytm')}
                    className={`flex flex-col items-center gap-3 p-6 border rounded-xl transition-all ${paymentMethod === 'paytm' ? 'border-indigo-600 bg-indigo-50/30' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    <Wallet size={24} className={paymentMethod === 'paytm' ? 'text-indigo-600' : 'text-gray-400'} />
                    <span className="text-xs font-bold uppercase tracking-widest">Paytm</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`flex flex-col items-center gap-3 p-6 border rounded-xl transition-all ${paymentMethod === 'upi' ? 'border-indigo-600 bg-indigo-50/30' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    <Smartphone size={24} className={paymentMethod === 'upi' ? 'text-indigo-600' : 'text-gray-400'} />
                    <span className="text-xs font-bold uppercase tracking-widest">UPI</span>
                  </button>
                </div>

                {paymentMethod === 'card' ? (
                  <div className="bg-gray-50 p-6 rounded-xl space-y-4 animate-slide-up">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Card Details</span>
                      <ShieldCheck size={20} className="text-green-600" />
                    </div>
                    <div className="relative">
                      <input required placeholder="Card Number" className="w-full border-gray-200 rounded-lg p-4 pl-12" value={formData.cardNumber} onChange={e => setFormData({...formData, cardNumber: e.target.value})} />
                      <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <input required placeholder="MM / YY" className="border-gray-200 rounded-lg p-4" value={formData.expiry} onChange={e => setFormData({...formData, expiry: e.target.value})} />
                      <input required placeholder="CVC" className="border-gray-200 rounded-lg p-4" value={formData.cvc} onChange={e => setFormData({...formData, cvc: e.target.value})} />
                    </div>
                  </div>
                ) : (
                  <div className="bg-indigo-50/50 p-8 rounded-xl text-center border border-indigo-100 animate-slide-up">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600 shadow-sm">
                      {paymentMethod === 'paytm' ? <Wallet size={24} /> : <Smartphone size={24} />}
                    </div>
                    <h4 className="font-bold mb-2">Secure Gateway Redirect</h4>
                    <p className="text-xs text-gray-500 leading-relaxed max-w-[280px] mx-auto">
                      You will be redirected to the secure {paymentMethod.toUpperCase()} environment to complete your transaction.
                    </p>
                  </div>
                )}
              </section>

              <button 
                type="submit" 
                className="w-full bg-black text-white py-5 rounded-full font-bold text-lg hover:bg-indigo-600 transition-all flex items-center justify-center gap-3"
              >
                Complete Payment of ${total}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-gray-50 p-8 rounded-2xl sticky top-32">
              <h3 className="font-serif font-bold text-xl mb-8">Order Summary</h3>
              <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
                {cart.map(item => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex gap-4">
                    <div className="w-16 h-20 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                      <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium">{item.name}</h4>
                      <p className="text-xs text-gray-500 mt-1">Size: {item.selectedSize} | Qty: {item.quantity}</p>
                      <p className="text-sm font-semibold mt-1">${item.price * item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t pt-6 space-y-4">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>${total}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Shipping</span>
                  <span className="text-indigo-600 font-bold uppercase text-[10px] tracking-widest">Complimentary</span>
                </div>
                <div className="flex justify-between text-xl font-bold pt-4 border-t border-dashed">
                  <span>Total</span>
                  <span>${total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SuccessPage = ({ order, onReturn }: { order: OrderDetails, onReturn: () => void }) => (
  <div className="min-h-screen flex items-center justify-center bg-white px-4 animate-slide-up">
    <div className="max-w-xl w-full text-center">
      <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-10 text-green-600">
        <CheckCircle2 size={48} />
      </div>
      <h1 className="text-4xl font-serif font-bold mb-4">Your Order is Confirmed</h1>
      <p className="text-gray-500 mb-12 leading-relaxed">
        Thank you, {order.customer.firstName}. Your style selection is now being prepared. 
        We've sent a detailed confirmation to <span className="text-black font-semibold">{order.customer.email}</span>.
      </p>

      <div className="bg-gray-50 p-8 rounded-2xl text-left mb-12">
        <div className="flex justify-between items-center mb-6">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">Order Reference</span>
          <span className="font-mono font-bold text-indigo-600">{order.id}</span>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Items ({order.items.reduce((a,b) => a + b.quantity, 0)})</span>
            <span className="font-medium">${order.total}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Payment Status</span>
            <span className="text-green-600 font-bold uppercase text-[10px] flex items-center gap-1">
              <CheckCircle2 size={12} /> Paid via {order.paymentMethod}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t pt-4 mt-4">
            <span>Total Amount</span>
            <span>${order.total}</span>
          </div>
        </div>
      </div>

      <button 
        onClick={onReturn}
        className="w-full bg-black text-white py-4 rounded-full font-bold hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
      >
        Continue Shopping <ChevronRight size={18} />
      </button>
    </div>
  </div>
);

const FashionStylist = ({ products, user }: { products: Product[], user: User | null }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const greeting = user 
      ? `Hello ${user.firstName}! I'm your VOGUE Stylist. Ready to find something that matches your style today?`
      : "Hello! I'm your VOGUE Stylist assistant. Looking for something specific or need help putting an outfit together?";
    
    setMessages([{ role: 'model', text: greeting, timestamp: new Date() }]);
  }, [user]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const advice = await getFashionAdvice(input, messages, products);
    
    setMessages(prev => [...prev, { role: 'model', text: advice, timestamp: new Date() }]);
    setIsTyping(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-[350px] md:w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-slide-up">
          <div className="bg-indigo-600 p-4 flex items-center gap-3 text-white">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold text-sm">Personal Stylist</h3>
              <p className="text-[10px] opacity-80">Online & Ready to assist</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-400 rounded-2xl px-4 py-2 text-xs italic">
                  Stylist is thinking...
                </div>
              </div>
            )}
          </div>
          <div className="p-4 border-t flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask for style advice..."
              className="flex-1 bg-gray-50 border-none focus:ring-2 focus:ring-indigo-600 rounded-full px-4 text-sm"
            />
            <button 
              onClick={handleSend}
              className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center hover:bg-indigo-600 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform hover:bg-indigo-600"
      >
        {isOpen ? <X size={24} /> : <Sparkles size={24} />}
      </button>
    </div>
  );
};

const ProductModal = ({ product, onClose, onAddToCart }: { product: Product, onClose: () => void, onAddToCart: (p: Product, size: string) => void }) => {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 bg-white/50 backdrop-blur rounded-full hover:bg-white transition-colors">
          <X size={20} />
        </button>
        <div className="md:w-1/2 bg-gray-100 overflow-hidden">
          <ImageWithFallback src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto">
          <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mb-2">{product.category}</p>
          <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">{product.name}</h2>
          <p className="text-xl font-medium text-gray-700 mb-6">${product.price}</p>
          
          <div className="mb-8">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Color: {selectedColor}</h4>
            <div className="flex gap-2">
              {product.colors.map(color => (
                <button 
                  key={color} 
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === color ? 'border-indigo-600 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: color.toLowerCase().replace(' ', '') }}
                />
              ))}
            </div>
          </div>

          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Select Size</h4>
              <button className="text-xs underline text-gray-500">Size Guide</button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.sizes.map(size => (
                <button 
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`py-3 text-sm font-medium border rounded transition-all ${selectedSize === size ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-black'}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>

          <button 
            onClick={() => onAddToCart(product, selectedSize)}
            className="w-full bg-black text-white py-4 rounded-full font-bold hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2"
          >
            Add to Bag <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<AppView>('shop');
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderDetails | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedSession = localStorage.getItem(SESSION_KEY);
    if (savedSession) {
      setUser(JSON.parse(savedSession));
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return PRODUCTS;
    return PRODUCTS.filter(p => p.category === activeCategory);
  }, [activeCategory]);

  const handleAddToCart = useCallback((product: Product, size?: string) => {
    const defaultSize = size || product.sizes[0];
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.selectedSize === defaultSize);
      if (existing) {
        return prev.map(item => 
          (item.id === product.id && item.selectedSize === defaultSize) 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1, selectedSize: defaultSize }];
    });
    setSelectedProduct(null);
    setIsCartOpen(true);
  }, []);

  const handleUpdateCartQty = useCallback((id: string, size: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.selectedSize === size) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  }, []);

  const handleRemoveFromCart = useCallback((id: string, size: string) => {
    setCart(prev => prev.filter(item => !(item.id === id && item.selectedSize === size)));
  }, []);

  const handleStartCheckout = () => {
    if (!user) {
      setIsCartOpen(false);
      setIsAuthOpen(true);
      return;
    }
    setIsCartOpen(false);
    setView('checkout');
  };

  const handleOrderComplete = (details: OrderDetails) => {
    setLastOrder(details);
    setCart([]);
    setView('success');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    if (view === 'checkout') setView('shop');
  };

  const resetToShop = () => {
    setActiveCategory('All');
    setView('shop');
  };

  if (view === 'checkout') {
    return <CheckoutPage cart={cart} onBack={() => setView('shop')} onComplete={handleOrderComplete} user={user} />;
  }

  if (view === 'success' && lastOrder) {
    return <SuccessPage order={lastOrder} onReturn={resetToShop} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar 
        cartCount={cart.length} 
        onOpenCart={() => setIsCartOpen(true)}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onLogoClick={resetToShop}
        user={user}
        onLoginClick={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-grow">
        {activeCategory === 'All' && (
          <section className="relative h-[80vh] bg-black overflow-hidden">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=2000" 
              alt="Hero" 
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 flex items-center justify-center text-center px-4">
              <div className="max-w-3xl">
                <p className="text-white text-sm font-bold tracking-[0.3em] uppercase mb-6 animate-slide-up">Season Collection 2024</p>
                <h2 className="text-5xl md:text-8xl font-serif text-white font-light italic mb-8 animate-slide-up [animation-delay:200ms]">
                  Elegance defined by <br />
                  <span className="font-bold not-italic">Innovation</span>
                </h2>
                <button 
                  onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-white text-black px-10 py-4 rounded-full font-bold hover:bg-indigo-600 hover:text-white transition-all duration-300 animate-slide-up [animation-delay:400ms]"
                >
                  Shop the Collection
                </button>
              </div>
            </div>
          </section>
        )}

        <section id="products" className="max-w-7xl mx-auto px-4 md:px-8 py-20">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2">{activeCategory} Collections</h2>
              <p className="text-gray-500">Discover our meticulously curated selection of premium garments.</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <p>Showing {filteredProducts.length} results</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={(p) => handleAddToCart(p)}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        </section>

        <section className="bg-gray-50 py-24">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              <div>
                <div className="w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center mx-auto mb-6">
                  <Star size={24} className="text-indigo-600" />
                </div>
                <h4 className="font-bold mb-2">Unmatched Quality</h4>
                <p className="text-sm text-gray-500 leading-relaxed">We source only the finest sustainable materials from across the globe.</p>
              </div>
              <div>
                <div className="w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center mx-auto mb-6">
                  <Sparkles size={24} className="text-indigo-600" />
                </div>
                <h4 className="font-bold mb-2">Expert Styling</h4>
                <p className="text-sm text-gray-500 leading-relaxed">Our cutting-edge styling assistant helps you craft the perfect wardrobe effortlessly.</p>
              </div>
              <div>
                <div className="w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center mx-auto mb-6">
                  <ShoppingBag size={24} className="text-indigo-600" />
                </div>
                <h4 className="font-bold mb-2">Seamless Delivery</h4>
                <p className="text-sm text-gray-500 leading-relaxed">Enjoy complimentary express shipping and 30-day hassle-free returns.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-black text-white py-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-3xl font-serif font-bold mb-6 tracking-tighter cursor-pointer text-gray-500" onClick={resetToShop}>VOGUE</h3>
            <p className="text-gray-400 max-w-sm mb-8">
              Redefining the digital shopping experience through artisanal craftsmanship and sophisticated styling assistance.
            </p>
            <div className="flex gap-4">
              {['Instagram', 'Twitter', 'Pinterest', 'LinkedIn'].map(s => (
                <a key={s} href="#" className="text-xs font-bold uppercase tracking-widest hover:text-indigo-600 transition-colors">{s}</a>
              ))}
            </div>
          </div>
          <div>
            <h5 className="font-bold mb-6 uppercase text-xs tracking-[0.2em] text-gray-500">Navigation</h5>
            <ul className="space-y-4 text-sm">
              <li><button onClick={resetToShop} className="hover:text-indigo-400 text-left">All Collections</button></li>
              <li><button onClick={() => setActiveCategory('Menswear')} className="hover:text-indigo-400 text-left">Menswear</button></li>
              <li><button onClick={() => setActiveCategory('Womenswear')} className="hover:text-indigo-400 text-left">Womenswear</button></li>
              <li><a href="#" className="hover:text-indigo-400">Lookbook</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold mb-6 uppercase text-xs tracking-[0.2em] text-gray-500">Customer Care</h5>
            <ul className="space-y-4 text-sm">
              <li><a href="#" className="hover:text-indigo-400">Contact Us</a></li>
              <li><a href="#" className="hover:text-indigo-400">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-indigo-400">Returns & Exchanges</a></li>
              <li><a href="#" className="hover:text-indigo-400">Sustainability</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/10 mt-20 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-gray-500 uppercase tracking-widest">
          <p>© 2024 VOGUE. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>
        </div>
      </footer>

      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cart={cart}
        onRemove={handleRemoveFromCart}
        onUpdateQty={handleUpdateCartQty}
        onCheckout={handleStartCheckout}
      />

      <FashionStylist products={PRODUCTS} user={user} />

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={setUser} 
      />

      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
