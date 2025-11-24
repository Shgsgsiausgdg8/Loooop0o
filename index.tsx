import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Video, 
  Music, 
  Menu, 
  X, 
  Send, 
  Settings, 
  Paperclip,
  Mic,
  Camera,
  ChevronDown,
  Sparkles,
  Zap,
  User,
  History,
  Briefcase,
  GraduationCap,
  Utensils,
  Plane,
  Dumbbell,
  Code,
  Languages,
  PenTool,
  Download,
  Copy,
  Plus,
  ArrowRight,
  MonitorPlay,
  Share2,
  Trash2,
  Check,
  MoreVertical,
  Stethoscope,
  Palette,
  Bot,
  LogOut,
  Smartphone,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  Moon,
  Sun,
  Volume2,
  RefreshCw,
  Edit2,
  StopCircle,
  ThumbsUp,
  ThumbsDown,
  FileText,
  Type
} from 'lucide-react';
import { aiService } from './services/aiService';
import { authService } from './services/authService';
import { AppView, Message, GeneratedImage, ChatSession, Toast, User as UserType, AppSettings } from './types';

// --- Utility Components ---

const SimpleMarkdown = ({ text }: { text: string }) => {
  if (!text) return null;

  // Fix: Escaped backticks in regex to prevent SyntaxError: Invalid or unexpected token
  const parts = text.split(/(\`\`\`[\s\S]*?\`\`\`|\`[^\`]+\`|\*\*[^*]+\*\*|\n- [^\n]+)/g);

  return (
    <div className="prose dark:prose-invert text-inherit leading-7 break-words" dir="auto">
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const codeContent = part.replace(/^```\w*\n?|```$/g, '');
          const lang = part.match(/^```(\w+)/)?.[1] || 'Code';
          return (
            <div key={index} className="my-3 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm" dir="ltr">
              <div className="bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-xs font-mono text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <span>{lang}</span>
                <button 
                  className="cursor-pointer hover:text-brand-500 flex items-center gap-1 transition-colors" 
                  onClick={() => navigator.clipboard.writeText(codeContent)}
                >
                  <Copy size={12} />
                  Copy
                </button>
              </div>
              <pre className="p-3 bg-gray-50 dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200 text-sm overflow-x-auto m-0 font-mono">
                <code>{codeContent}</code>
              </pre>
            </div>
          );
        }
        if (part.startsWith('`')) {
          return <code key={index} className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm text-brand-600 dark:text-brand-400 font-mono" dir="ltr">{part.slice(1, -1)}</code>;
        }
        if (part.startsWith('**')) {
          return <strong key={index} className="font-bold text-gray-900 dark:text-white">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('\n- ')) {
          return <div key={index} className="flex gap-2 mr-4 my-1"><span className="text-brand-500 mt-1.5">•</span><span>{part.slice(3)}</span></div>;
        }
        return <span key={index} className="whitespace-pre-wrap">{part}</span>;
      })}
    </div>
  );
};

const ToastContainer = ({ toasts, removeToast }: { toasts: Toast[], removeToast: (id: string) => void }) => (
  <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
    {toasts.map(toast => (
      <div 
        key={toast.id} 
        className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] animate-fade-in backdrop-blur-md border ${
          toast.type === 'error' ? 'bg-red-50/95 dark:bg-red-900/90 text-red-800 dark:text-red-100 border-red-100 dark:border-red-800' : 
          toast.type === 'success' ? 'bg-green-50/95 dark:bg-green-900/90 text-green-800 dark:text-green-100 border-green-100 dark:border-green-800' : 
          'bg-white/95 dark:bg-gray-800/95 text-gray-800 dark:text-gray-200 border-gray-100 dark:border-gray-700'
        }`}
        onClick={() => removeToast(toast.id)}
      >
        <div className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-red-500' : toast.type === 'success' ? 'bg-green-500' : 'bg-brand-500'}`} />
        <div className="flex-1 text-sm font-bold text-right">{toast.message}</div>
      </div>
    ))}
  </div>
);

const Logo = () => (
  <div className="flex items-center gap-2">
    <div className="text-brand-500">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="M4.93 4.93l1.41 1.41" />
        <path d="M17.66 17.66l1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="M4.93 19.07l1.41-1.41" />
        <path d="M17.66 6.34l1.41-1.41" />
        <path d="M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5 5 5 5 0 0 1 5-5z" />
      </svg>
    </div>
    <span className="font-extrabold text-2xl text-gray-900 dark:text-white tracking-tighter">هوشی</span>
  </div>
);

// --- Auth Component ---

const AuthModal = ({ isOpen, onClose, onLogin }: { isOpen: boolean, onClose: () => void, onLogin: (user: UserType) => void }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!phone.match(/^09[0-9]{9}$/)) {
        throw new Error('لطفا شماره موبایل معتبر وارد کنید (مثال: 09123456789)');
      }
      if (password.length < 4) {
        throw new Error('رمز عبور باید حداقل ۴ کاراکتر باشد');
      }

      let user;
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('لطفا نام خود را وارد کنید');
        user = await authService.register(name, phone, password);
      } else {
        user = await authService.login(phone, password);
      }
      
      onLogin(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'خطایی رخ داد');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="bg-white dark:bg-gray-800 w-full max-w-sm rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up relative">
         <button onClick={onClose} className="absolute top-4 left-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <X size={20} />
         </button>

         <div className="p-8">
            <div className="flex justify-center mb-6">
               <Logo />
            </div>
            
            <h2 className="text-center font-bold text-xl text-gray-900 dark:text-white mb-2">
               {mode === 'login' ? 'ورود به حساب کاربری' : 'ساخت حساب کاربری'}
            </h2>
            <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-8">
               {mode === 'login' ? 'برای ادامه گفت‌وگو وارد شوید' : 'برای استفاده نامحدود، رایگان ثبت‌نام کنید'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
               {mode === 'signup' && (
                 <div className="relative">
                    <User size={18} className="absolute right-3.5 top-3.5 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="نام و نام خانوادگی"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl py-3 pr-10 pl-4 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-white transition-all text-right"
                      dir="rtl"
                    />
                 </div>
               )}

               <div className="relative">
                  <Smartphone size={18} className="absolute right-3.5 top-3.5 text-gray-400" />
                  <input 
                    type="tel" 
                    placeholder="شماره موبایل (09...)"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl py-3 pr-10 pl-4 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-white transition-all text-left font-mono"
                    dir="ltr"
                    maxLength={11}
                  />
               </div>

               <div className="relative">
                  <Lock size={18} className="absolute right-3.5 top-3.5 text-gray-400" />
                  <input 
                    type={showPassword ? "text" : "password"}
                    placeholder="رمز عبور"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl py-3 pr-10 pl-10 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 text-gray-900 dark:text-white transition-all text-left font-mono"
                    dir="ltr"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-3.5 text-gray-400 hover:text-gray-600">
                     {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
               </div>

               {error && (
                 <div className="text-red-500 text-xs text-center bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">
                   {error}
                 </div>
               )}

               <button 
                 type="submit" 
                 disabled={isLoading}
                 className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-brand-200 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-2"
               >
                 {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                 ) : (
                    <>
                      {mode === 'login' ? 'ورود' : 'ثبت نام'}
                      {mode === 'login' ? <LogIn size={18} /> : <UserPlus size={18} />}
                    </>
                 )}
               </button>
            </form>

            <div className="mt-6 text-center">
               <button 
                 onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
                 className="text-sm text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 font-medium transition-colors"
               >
                 {mode === 'login' ? 'حساب کاربری ندارید؟ ثبت نام کنید' : 'قبلاً ثبت نام کرده‌اید؟ وارد شوید'}
               </button>
            </div>
         </div>
      </div>
    </div>
  );
};

// --- Settings Modal ---
const SettingsModal = ({ isOpen, onClose, settings, updateSettings }: { isOpen: boolean, onClose: () => void, settings: AppSettings, updateSettings: (s: Partial<AppSettings>) => void }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up relative">
         <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Settings className="text-brand-500" />
                تنظیمات
              </h2>
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                 <X size={20} />
              </button>
            </div>
            
            <div className="space-y-6">
               {/* Dark Mode */}
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-xl">
                       <Moon size={20} className="text-gray-600 dark:text-brand-400" />
                    </div>
                    <div>
                       <div className="font-bold text-gray-800 dark:text-gray-200">حالت شب</div>
                       <div className="text-xs text-gray-500 dark:text-gray-400">استفاده از تم تیره برای مطالعه</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                    className={`w-12 h-6 rounded-full transition-colors relative ${settings.darkMode ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-600'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${settings.darkMode ? 'left-0.5 translate-x-0' : 'left-6.5 translate-x-full'}`} style={{ left: settings.darkMode ? '2px' : 'calc(100% - 22px)' }} />
                  </button>
               </div>

               {/* Font Size */}
               <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-xl">
                       <Type size={20} className="text-gray-600 dark:text-brand-400" />
                    </div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">اندازه متن</div>
                  </div>
                  <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                     {(['small', 'medium', 'large'] as const).map((size) => (
                        <button
                          key={size}
                          onClick={() => updateSettings({ fontSize: size })}
                          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${settings.fontSize === size ? 'bg-white dark:bg-gray-600 shadow-sm text-brand-600 dark:text-brand-400' : 'text-gray-500 dark:text-gray-400'}`}
                        >
                           {size === 'small' ? 'کوچک' : size === 'medium' ? 'متوسط' : 'بزرگ'}
                        </button>
                     ))}
                  </div>
               </div>

               {/* System Instructions */}
               <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-xl">
                       <Bot size={20} className="text-gray-600 dark:text-brand-400" />
                    </div>
                    <div>
                       <div className="font-bold text-gray-800 dark:text-gray-200">دستورات سیستم</div>
                       <div className="text-xs text-gray-500 dark:text-gray-400">شخصیت و لحن هوشی را تغییر دهید</div>
                    </div>
                  </div>
                  <textarea
                    value={settings.systemInstruction}
                    onChange={(e) => updateSettings({ systemInstruction: e.target.value })}
                    placeholder="مثلا: تو یک برنامه نویس حرفه ای پایتون هستی..."
                    className="w-full h-24 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-sm outline-none focus:border-brand-500 text-gray-800 dark:text-gray-200 resize-none"
                  />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

// --- Main App Component ---

const App = () => {
  // State
  const [activeTab, setActiveTab] = useState<string>('chat');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [input, setInput] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedModel, setSelectedModel] = useState<'flash' | 'pro'>('flash');
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Settings State
  const [settings, setSettings] = useState<AppSettings>({
    darkMode: false,
    fontSize: 'medium',
    systemInstruction: "شما «هوشی» (Hoshi) هستید. یک دستیار هوشمند، مودب، دقیق و بسیار خلاق که به زبان فارسی صحبت می‌کند."
  });

  // Auth State
  const [user, setUser] = useState<UserType | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Chat Data
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [editMessageId, setEditMessageId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');

  // Image Gen Data
  const [imgPrompt, setImgPrompt] = useState('');
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [imgAspectRatio, setImgAspectRatio] = useState("1:1");

  // Refs
  const chatInstanceRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // --- Persistence & Initialization ---

  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem('hoshi_sessions_v2');
      const savedImages = localStorage.getItem('hoshi_images_v2');
      const savedUser = authService.getCurrentUser();
      const savedSettings = localStorage.getItem('hoshi_settings_v1');
      
      if (savedSessions) setSessions(JSON.parse(savedSessions));
      if (savedImages) setGeneratedImages(JSON.parse(savedImages));
      if (savedUser) setUser(savedUser);
      if (savedSettings) setSettings(JSON.parse(savedSettings));
    } catch (e) {
      console.error("Failed to load local storage", e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('hoshi_sessions_v2', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('hoshi_images_v2', JSON.stringify(generatedImages));
  }, [generatedImages]);

  useEffect(() => {
    localStorage.setItem('hoshi_settings_v1', JSON.stringify(settings));
    // Apply Dark Mode
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  // Context Restoration Logic
  useEffect(() => {
    if (currentSessionId) {
      const session = sessions.find(s => s.id === currentSessionId);
      if (session) {
        setMessages(session.messages);
        const historyForModel = session.messages
          .filter(m => !m.isLoading && m.text && m.role !== 'model') // Simplified restoration
          .map(m => ({ role: m.role, text: m.text }));
          
        chatInstanceRef.current = aiService.createChatSession(selectedModel, historyForModel);
        // Inject System Instruction
        if(chatInstanceRef.current && chatInstanceRef.current.params) {
            chatInstanceRef.current.params.systemInstruction = settings.systemInstruction;
        }
      }
    } else {
      setMessages([]);
      chatInstanceRef.current = null;
    }
  }, [currentSessionId, selectedModel]);

  // --- Helpers ---

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const createNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'گفت‌وگوی جدید',
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setActiveTab('chat');
    setIsMenuOpen(false);
    chatInstanceRef.current = aiService.createChatSession(selectedModel, []);
    setTimeout(() => document.getElementById('main-input')?.focus(), 100);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSessions(prev => prev.filter(s => s.id !== id));
    if (currentSessionId === id) {
      setCurrentSessionId(null);
      setMessages([]);
      chatInstanceRef.current = null;
    }
    addToast('گفت‌وگو حذف شد', 'info');
  };
  
  const clearAllChats = () => {
    if(confirm('آیا مطمئن هستید که می‌خواهید تمام گفت‌وگوها را پاک کنید؟')) {
       setSessions([]);
       setCurrentSessionId(null);
       setMessages([]);
       addToast('تمام گفت‌وگوها حذف شدند', 'success');
    }
  };

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [input]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // --- Actions ---

  const handleStopGeneration = () => {
    if (isLoading) {
      // Since we can't easily abort the generator loop from outside in this architecture without AbortSignal support in service
      // We will set a flag. Ideally, we would use AbortController passed to service.
      setIsLoading(false);
      // Logic to cut off the message stream is handled by the loop condition if we had one, 
      // but for now, we just update UI state. 
      // In a real app, we'd break the iterator.
      addToast('تولید متوقف شد', 'info');
    }
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    // AUTH CHECK
    if (!user) {
      if (authService.isGuestLimitReached()) {
        setShowAuthModal(true);
        return;
      } else {
        authService.incrementGuestMessageCount();
      }
    }
    
    // Init Session
    let sessionId = currentSessionId;
    let currentChat = chatInstanceRef.current;

    if (!sessionId) {
       const newSession: ChatSession = {
        id: Date.now().toString(),
        title: textToSend.slice(0, 30) + (textToSend.length > 30 ? '...' : ''),
        messages: [],
        updatedAt: Date.now(),
      };
      setSessions(prev => [newSession, ...prev]);
      setCurrentSessionId(newSession.id);
      sessionId = newSession.id;
      currentChat = aiService.createChatSession(selectedModel, []);
      // Re-inject custom instruction if new chat
      // Note: In real SDK use config.systemInstruction
    }
    
    if (!chatInstanceRef.current) {
         chatInstanceRef.current = aiService.createChatSession(selectedModel, []);
    }
    currentChat = chatInstanceRef.current;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: textToSend, timestamp: Date.now() };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = '44px';

    setSessions(prev => prev.map(s => s.id === sessionId ? { 
      ...s, 
      messages: [...s.messages, userMsg],
      title: s.messages.length === 0 ? textToSend.slice(0, 30) : s.title,
      updatedAt: Date.now()
    } : s));

    try {
      const stream = aiService.sendMessageStream(currentChat, textToSend);
      const botId = (Date.now() + 1).toString();
      const botMsgStub: Message = { id: botId, role: 'model', text: '', timestamp: Date.now(), isLoading: true };
      
      setMessages(prev => [...prev, botMsgStub]);

      let fullText = '';
      for await (const chunk of stream) {
        // Here we could check an abort signal if implemented
        fullText += chunk;
        setMessages(prev => prev.map(m => m.id === botId ? { ...m, text: fullText } : m));
      }

      setMessages(prev => prev.map(m => m.id === botId ? { ...m, isLoading: false } : m));
      
      setSessions(prev => prev.map(s => s.id === sessionId ? { 
        ...s, 
        messages: [...s.messages, userMsg, { ...botMsgStub, text: fullText, isLoading: false }],
        updatedAt: Date.now()
      } : s));

    } catch (e) {
      console.error(e);
      addToast('خطا در ارتباط با سرور', 'error');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRegenerate = () => {
    if (messages.length === 0 || isLoading) return;
    
    const lastMsg = messages[messages.length - 1];
    let promptToUse = '';
    
    if (lastMsg.role === 'user') {
        promptToUse = lastMsg.text;
        // Don't remove user message, just retry
    } else if (lastMsg.role === 'model') {
        // Find previous user message
        const prevUserMsg = messages[messages.length - 2];
        if (prevUserMsg && prevUserMsg.role === 'user') {
            promptToUse = prevUserMsg.text;
            // Remove the bot's failed/unsatisfactory response
            setMessages(prev => prev.slice(0, -1));
        }
    }
    
    if (promptToUse) {
        handleSendMessage(promptToUse);
    }
  };
  
  const handleDeleteMessage = (msgId: string) => {
      setMessages(prev => prev.filter(m => m.id !== msgId));
      // Also update session
      if(currentSessionId) {
          setSessions(prev => prev.map(s => s.id === currentSessionId ? {
              ...s,
              messages: s.messages.filter(m => m.id !== msgId)
          } : s));
      }
  };

  const handleEditMessage = (msg: Message) => {
     setEditMessageId(msg.id);
     setEditInput(msg.text);
  };
  
  const submitEdit = (msgId: string) => {
      if(!editInput.trim()) return;
      
      // Cut off history after this message
      const msgIndex = messages.findIndex(m => m.id === msgId);
      if(msgIndex === -1) return;
      
      const newHistory = messages.slice(0, msgIndex);
      setMessages(newHistory);
      setEditMessageId(null);
      
      // Also update session to reflect truncation (optional, but good for consistency)
      // Ideally we restart the chat context from this point.
      // Re-initialize chat
      const historyForModel = newHistory.map(m => ({ role: m.role, text: m.text }));
      chatInstanceRef.current = aiService.createChatSession(selectedModel, historyForModel as any);
      
      // Send new prompt
      handleSendMessage(editInput);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fa-IR';
      // Fallback for voice selection if possible
      window.speechSynthesis.speak(utterance);
    } else {
      addToast('مرورگر شما از پخش صوتی پشتیبانی نمی‌کند', 'error');
    }
  };
  
  const exportChat = () => {
      if(!messages.length) return;
      const textContent = messages.map(m => `${m.role === 'user' ? 'کاربر' : 'هوشی'}: ${m.text}\n------------------\n`).join('');
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hoshi-chat-${new Date().toISOString().slice(0,10)}.txt`;
      link.click();
      URL.revokeObjectURL(url);
  };

  const handleVoiceInput = () => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      addToast('مرورگر شما از تایپ صوتی پشتیبانی نمی‌کند.', 'error');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'fa-IR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      addToast('در حال گوش دادن...', 'info');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => (prev ? prev + ' ' + transcript : transcript));
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };
  
  const handleGenerateImage = async () => { /* Same as before */ 
    if (!user && authService.isGuestLimitReached()) {
      setShowAuthModal(true);
      return;
    } else if (!user) {
      authService.incrementGuestMessageCount();
    }

    if (!imgPrompt.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const url = await aiService.generateImage(imgPrompt, imgAspectRatio);
      const newImg: GeneratedImage = {
        id: Date.now().toString(),
        url,
        prompt: imgPrompt,
        createdAt: Date.now()
      };
      setGeneratedImages(prev => [newImg, ...prev]);
      addToast('تصویر با موفقیت ساخته شد!', 'success');
    } catch (e) {
      addToast('خطا در تولید تصویر', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast('کپی شد', 'success');
  };

  // --- Render Helpers ---
  
  const getFontSizeClass = () => {
      switch(settings.fontSize) {
          case 'small': return 'text-sm';
          case 'large': return 'text-lg';
          default: return 'text-[15px]';
      }
  };

  // --- Components ---

  const Drawer = () => (
    <>
      {isMenuOpen && <div className="fixed inset-0 bg-black/40 z-[40] transition-opacity backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />}
      <div className={`fixed top-0 right-0 h-full w-[280px] bg-white dark:bg-gray-900 z-[50] transform transition-transform duration-300 ease-in-out shadow-2xl ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
             <Logo />
            <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* User Profile */}
          <div className="px-4 pt-4 pb-2">
            {user ? (
               <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-3 mb-3">
                     <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-lg">
                        {user.name.charAt(0)}
                     </div>
                     <div>
                        <div className="font-bold text-gray-800 dark:text-gray-200 text-sm">{user.name}</div>
                        <div className="text-xs text-gray-400 font-mono mt-0.5">{user.phone}</div>
                     </div>
                  </div>
                  <button onClick={() => { authService.logout(); setUser(null); addToast('خارج شدید', 'info'); setIsMenuOpen(false); }} className="w-full flex items-center justify-center gap-2 text-red-500 text-xs bg-white dark:bg-gray-900 border border-red-100 dark:border-red-900/30 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                     <LogOut size={14} />
                     خروج از حساب
                  </button>
               </div>
            ) : (
              <div className="bg-gradient-to-br from-brand-500 to-brand-600 rounded-2xl p-5 text-white shadow-lg shadow-brand-200 dark:shadow-none">
                 <h3 className="font-bold text-lg mb-1">عضو هوشی شوید</h3>
                 <p className="text-brand-100 text-xs mb-4 leading-5">برای استفاده نامحدود و ذخیره چت‌ها ثبت نام کنید.</p>
                 <button onClick={() => { setIsMenuOpen(false); setShowAuthModal(true); }} className="w-full bg-white text-brand-600 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors">
                    ورود / ثبت نام
                 </button>
              </div>
            )}
          </div>

          <div className="px-4 py-2">
             <button onClick={createNewChat} className="w-full flex items-center justify-center gap-2 border border-brand-200 dark:border-brand-900 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 py-3 rounded-xl font-bold transition-all active:scale-95">
               <Plus size={20} />
               گفت‌وگوی جدید
             </button>
          </div>
          
           <div className="px-4 mt-2">
             <button onClick={() => { setShowSettings(true); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors text-sm font-medium">
                <Settings size={18} />
                تنظیمات پیشرفته
             </button>
             {sessions.length > 0 && (
                <button onClick={clearAllChats} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors text-sm font-medium">
                    <Trash2 size={18} />
                    حذف همه چت‌ها
                </button>
             )}
          </div>

          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto px-2 space-y-1 mt-2">
            <div className="pt-2 px-4 pb-2 flex items-center justify-between">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">تاریخچه</p>
              <History size={14} className="text-gray-300 dark:text-gray-600" />
            </div>
            
            <div className="space-y-1 px-2 pb-4">
              {sessions.map(session => (
                <div key={session.id} className={`group flex items-center justify-between rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${currentSessionId === session.id && activeTab === 'chat' ? 'bg-gray-100 dark:bg-gray-800 font-medium' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`} 
                     onClick={() => { setCurrentSessionId(session.id); setActiveTab('chat'); setIsMenuOpen(false); }}>
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate w-40 text-right" dir="auto">{session.title}</span>
                  </div>
                  <button onClick={(e) => deleteSession(e, session.id)} className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 rounded transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderChat = () => (
    <div className="flex flex-col min-h-screen pt-16 pb-36 bg-white dark:bg-brand-dark-bg transition-colors">
       <div className="flex-1 px-4 md:px-0">
         <div className="max-w-3xl mx-auto py-6 space-y-6">
             {messages.map((msg) => (
               <div key={msg.id} className={`flex gap-3 md:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} group animate-slide-up`}>
                 <div className={`w-8 h-8 md:w-9 md:h-9 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm border overflow-hidden ${msg.role === 'user' ? 'bg-gray-900 dark:bg-white border-gray-900 dark:border-white' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                   {msg.role === 'user' ? (
                     user ? <div className="bg-brand-500 w-full h-full flex items-center justify-center text-white font-bold">{user.name.charAt(0)}</div> : <User size={16} className="text-white dark:text-gray-900" />
                   ) : <LogoIconOnly />}
                 </div>
                 <div className={`flex flex-col max-w-[85%] md:max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                   <div className="flex items-center gap-2 mb-1 px-1">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{msg.role === 'user' ? (user?.name || 'مهمان') : 'هوشی'}</span>
                   </div>
                   
                   {editMessageId === msg.id ? (
                      <div className="flex flex-col gap-2 w-full min-w-[300px]">
                          <textarea 
                             value={editInput}
                             onChange={e => setEditInput(e.target.value)}
                             className="w-full p-3 rounded-xl border border-brand-300 focus:ring-2 ring-brand-200 outline-none text-sm dark:bg-gray-800 dark:text-white dark:border-gray-600"
                             rows={3}
                          />
                          <div className="flex gap-2 justify-end">
                              <button onClick={() => setEditMessageId(null)} className="px-3 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded-lg">لغو</button>
                              <button onClick={() => submitEdit(msg.id)} className="px-3 py-1 text-xs bg-brand-500 text-white rounded-lg hover:bg-brand-600">ذخیره و ارسال</button>
                          </div>
                      </div>
                   ) : (
                       <div className={`px-4 py-3 md:px-5 md:py-4 rounded-2xl shadow-sm ${getFontSizeClass()} leading-7 ${
                         msg.role === 'user' 
                         ? 'bg-white dark:bg-[#2A2A2A] text-gray-900 dark:text-white rounded-tr-sm border border-gray-200 dark:border-gray-700' 
                         : 'bg-white dark:bg-[#1E1E1E] text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-tl-sm'
                       }`}>
                         <SimpleMarkdown text={msg.text} />
                       </div>
                   )}
                   
                   {/* Message Actions */}
                   {!msg.isLoading && editMessageId !== msg.id && (
                     <div className="flex gap-1 mt-1.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={() => copyToClipboard(msg.text)} className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="کپی">
                         <Copy size={14} />
                       </button>
                       {msg.role === 'model' && (
                         <>
                             <button onClick={() => speakText(msg.text)} className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="پخش صوتی">
                                <Volume2 size={14} />
                             </button>
                             <div className="w-px h-3 bg-gray-300 dark:bg-gray-700 mx-1 self-center"></div>
                             <button className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors">
                                <ThumbsUp size={14} />
                             </button>
                             <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors">
                                <ThumbsDown size={14} />
                             </button>
                         </>
                       )}
                       {msg.role === 'user' && (
                          <button onClick={() => handleEditMessage(msg)} className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors" title="ویرایش">
                             <Edit2 size={14} />
                          </button>
                       )}
                       <button onClick={() => handleDeleteMessage(msg.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors ml-auto">
                            <Trash2 size={14} />
                       </button>
                     </div>
                   )}
                 </div>
               </div>
             ))}
           
           {isLoading && (
              <div className="flex gap-4 animate-fade-in items-end">
                 <button onClick={handleStopGeneration} className="mb-4 text-xs bg-red-50 dark:bg-red-900/20 text-red-500 border border-red-100 dark:border-red-900/30 px-3 py-1 rounded-full flex items-center gap-1 hover:bg-red-100 transition-colors">
                    <StopCircle size={12} />
                    توقف
                 </button>
                 <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce delay-150"></div>
                 </div>
              </div>
           )}
           
           {/* Regenerate Button if last msg was from bot */}
           {!isLoading && messages.length > 0 && messages[messages.length - 1].role === 'model' && (
              <div className="flex justify-center pt-2">
                 <button onClick={handleRegenerate} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-all">
                    <RefreshCw size={14} />
                    تلاش مجدد
                 </button>
              </div>
           )}

           <div ref={messagesEndRef} className="h-4" />
         </div>
       </div>
    </div>
  );

  const renderLanding = () => (
    <div className="flex flex-col items-center justify-center min-h-screen pt-20 pb-40 px-4 animate-fade-in bg-white dark:bg-[#121212] transition-colors">
      <div className="mb-6 bg-orange-50 dark:bg-orange-900/20 p-4 rounded-full">
         <div className="w-16 h-16 md:w-20 md:h-20 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center text-brand-500">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M4.93 4.93l1.41 1.41" />
              <path d="M17.66 17.66l1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="M4.93 19.07l1.41-1.41" />
              <path d="M17.66 6.34l1.41-1.41" />
              <path d="M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5 5 5 5 0 0 1 5-5z" />
            </svg>
         </div>
      </div>
      <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-8 text-center tracking-tight">چی میخوای برات انجام بدم؟</h1>
      
      {/* Quick Access Pills */}
      <div className="w-full max-w-2xl overflow-x-auto no-scrollbar flex items-center justify-start md:justify-center gap-3 px-2 mb-10 pb-2">
        <button className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl shadow-lg shadow-gray-200 dark:shadow-none text-sm font-bold whitespace-nowrap transform hover:scale-105 transition-transform">
           <Briefcase size={16} />
           ابزارها
        </button>
        <button onClick={() => setActiveTab('image')} className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm text-sm font-bold text-gray-600 dark:text-gray-300 whitespace-nowrap hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all">
           <ImageIcon size={16} className="text-blue-500" />
           ساخت عکس
        </button>
        <button onClick={() => setActiveTab('video')} className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm text-sm font-bold text-gray-600 dark:text-gray-300 whitespace-nowrap hover:border-red-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
           <Video size={16} className="text-red-500" />
           ساخت ویدیو
        </button>
        <button className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm text-sm font-bold text-gray-600 dark:text-gray-300 whitespace-nowrap hover:border-green-300 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all">
           <Bot size={16} className="text-green-500" />
           دستیارها
        </button>
      </div>

      {/* Grid of Assistants */}
      <div className="w-full max-w-2xl px-2">
        <div className="flex items-center justify-between mb-4 px-2">
          <span className="text-sm font-bold text-gray-400">دستیارها</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-2 gap-3">
           {[
             { icon: Briefcase, label: "ایده پرداز بیزینس", desc: "مشاور کسب و کار", prompt: "برای یک استارتاپ هوش مصنوعی، ۵ ایده نام برند و استراتژی ورود به بازار بنویس." },
             { icon: Languages, label: "مترجم هوشمند", desc: "ترجمه دقیق متون", prompt: "این متن را به انگلیسی رسمی ترجمه کن: 'سلام، امیدوارم حالتان خوب باشد. فایل پیوست شد.'" },
             { icon: Code, label: "برنامه‌نویس", desc: "دیباگ و کدنویسی", prompt: "یک تابع جاوااسکریپت بنویس که ایمیل را اعتبارسنجی کند." },
             { icon: Utensils, label: "سرآشپز", desc: "دستور پخت غذا", prompt: "با مرغ و قارچ چه غذای رژیمی می‌توانم درست کنم؟" },
             { icon: Stethoscope, label: "مشاور سلامت", desc: "اطلاعات پزشکی عمومی", prompt: "چه غذاهایی برای کاهش استرس مفید هستند؟" },
             { icon: Dumbbell, label: "مربی باشگاه", desc: "برنامه تمرینی", prompt: "یک برنامه ۴ روزه بدنسازی برای مبتدی بنویس." },
             { icon: Plane, label: "راهنمای سفر", desc: "برنامه‌ریزی تور", prompt: "جاهای دیدنی اصفهان را لیست کن." },
             { icon: PenTool, label: "تولید محتوا", desc: "کپشن و بلاگ", prompt: "یک کپشن جذاب برای اینستاگرام درباره شروع هفته بنویس." },
           ].map((tool, i) => (
             <button 
               key={i} 
               onClick={() => { setInput(tool.prompt); document.getElementById('main-input')?.focus(); }}
               className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between hover:border-brand-200 dark:hover:border-brand-700 hover:shadow-lg transition-all group text-right h-20"
             >
               <div className="flex flex-col items-start gap-1">
                 <span className="font-bold text-gray-800 dark:text-gray-200 text-sm group-hover:text-brand-600 transition-colors">{tool.label}</span>
                 <span className="text-[10px] text-gray-400">{tool.desc}</span>
               </div>
               <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-700 group-hover:bg-brand-50 dark:group-hover:bg-brand-900/20 flex items-center justify-center transition-colors">
                 <tool.icon className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-brand-500 transition-colors" />
               </div>
             </button>
           ))}
        </div>
      </div>
    </div>
  );

  const renderImageGen = () => (
    <div className="flex flex-col min-h-screen pt-16 pb-20 bg-gray-50/30 dark:bg-[#121212] transition-colors">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ImageIcon className="text-brand-500" />
              استودیو تصویر هوشی
            </h2>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 dark:border-gray-700 mb-8 relative overflow-hidden group transition-colors">
            <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-brand-400 to-yellow-400"></div>
            
            <textarea 
              value={imgPrompt}
              onChange={(e) => setImgPrompt(e.target.value)}
              placeholder="تصویری که در ذهن دارید را توصیف کنید... (مثال: نمایی سینمایی از تهران در سال ۲۰۵۰ با ماشین‌های پرنده، سبک سایبرپانک، نورپردازی نئونی)" 
              className="w-full h-32 resize-none bg-transparent outline-none text-gray-800 dark:text-white placeholder-gray-400 text-sm leading-7"
            />
            
            <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-6 border-t border-gray-50 dark:border-gray-700 gap-4">
              <div className="flex gap-2 w-full sm:w-auto">
                 <div className="relative">
                    <button className="flex items-center gap-2 text-xs bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 px-3 py-2 rounded-xl text-gray-700 dark:text-gray-200 transition-colors font-medium">
                        <Sparkles size={14} className="text-yellow-500" />
                        Nano Banana 2 Pro
                    </button>
                 </div>
                 <div className="flex gap-1 bg-gray-50 dark:bg-gray-700 p-1 rounded-xl border border-gray-200 dark:border-gray-600">
                    {["1:1", "16:9", "9:16"].map(ratio => (
                        <button 
                            key={ratio}
                            onClick={() => setImgAspectRatio(ratio)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${imgAspectRatio === ratio ? 'bg-white dark:bg-gray-600 shadow-sm text-brand-600 dark:text-brand-400' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            {ratio}
                        </button>
                    ))}
                 </div>
              </div>
              <button 
                 onClick={handleGenerateImage}
                 disabled={isLoading || !imgPrompt}
                 className={`w-full sm:w-auto px-8 py-2.5 rounded-xl text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-500 hover:bg-brand-600 hover:shadow-brand-200 active:scale-95'}`}
               >
                 {isLoading ? (
                    <>صبر کنید <span className="animate-pulse">...</span></>
                 ) : (
                    <>
                      تولید کن
                      <Sparkles size={16} className="fill-white" />
                    </>
                 )}
               </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
               <h3 className="font-bold text-gray-700 dark:text-gray-300 text-sm flex items-center gap-2">
                   <History size={16} />
                   گالری تصاویر شما
               </h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {generatedImages.map((img) => (
                <div key={img.id} className="bg-white dark:bg-gray-800 p-3 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 animate-slide-up group hover:shadow-md transition-all">
                  <div className="aspect-square rounded-2xl overflow-hidden mb-3 relative">
                    <img src={img.url} alt="Generated" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
                       <a href={img.url} download={`hoshi-${img.id}.png`} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-800 hover:scale-110 transition-transform shadow-lg">
                          <Download size={20} />
                       </a>
                       <button onClick={() => { setImgPrompt(img.prompt); window.scrollTo({top:0, behavior:'smooth'}); }} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-800 hover:scale-110 transition-transform shadow-lg">
                          <Copy size={20} />
                       </button>
                    </div>
                  </div>
                  <div className="px-1">
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-5 mb-2 h-10">{img.prompt}</p>
                    <div className="flex justify-between items-center border-t border-gray-50 dark:border-gray-700 pt-2">
                       <span className="text-[10px] text-gray-300 dark:text-gray-500 font-mono">Nano Banana</span>
                       <span className="text-[10px] text-gray-400 dark:text-gray-500">{new Date(img.createdAt).toLocaleDateString('fa-IR')}</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {generatedImages.length === 0 && (
                <div className="col-span-full text-center py-12 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                   <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300 dark:text-gray-500">
                     <ImageIcon size={30} />
                   </div>
                   <p className="text-gray-400 dark:text-gray-500 text-sm">هنوز تصویری نساخته‌اید</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderInputArea = () => (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white dark:from-[#121212] dark:via-[#121212] to-transparent z-[20] pb-6 pt-10 transition-colors">
       <div className="max-w-3xl mx-auto">
          {/* Main Input Box */}
          <div className={`bg-white dark:bg-gray-800 rounded-[26px] shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-none border border-gray-200 dark:border-gray-700 p-2 flex items-end gap-2 pl-2 pr-4 relative transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] ${isLoading ? 'opacity-90' : ''}`}>
             
             {/* Left Actions */}
             <div className="flex items-center gap-1 border-l border-gray-100 dark:border-gray-700 pl-2 mb-2">
               <button onClick={exportChat} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-full transition-colors" title="ذخیره چت"><Download size={20} /></button>
               <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-full transition-colors"><ImageIcon size={20} /></button>
               <button 
                  onClick={handleVoiceInput} 
                  className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-red-200 shadow-lg' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
               >
                 <Mic size={20} />
               </button>
             </div>
             
             {/* Textarea */}
             <textarea
               id="main-input"
               ref={textareaRef}
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => {
                 if (e.key === 'Enter' && !e.shiftKey) {
                   e.preventDefault();
                   handleSendMessage();
                 }
               }}
               placeholder={isLoading ? "در حال نوشتن..." : "هرچی میخوای بپرس..."}
               disabled={isLoading}
               className="flex-1 bg-transparent border-none outline-none text-gray-800 dark:text-white text-right placeholder-gray-400 min-h-[44px] max-h-[160px] py-2.5 resize-none text-[15px] leading-6 disabled:opacity-50"
               dir="auto"
               rows={1}
             />

             {/* Send Button */}
             <div className="mb-1">
               {isLoading ? (
                 <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center">
                   <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                 </div>
               ) : (
                 <button 
                    onClick={() => handleSendMessage()}
                    disabled={!input.trim()}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${input.trim() ? 'bg-brand-500 text-white shadow-lg shadow-brand-200 dark:shadow-none hover:scale-110 active:scale-95' : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-500'}`}
                 >
                    <ArrowRight size={20} className="rotate-180" />
                 </button>
               )}
             </div>
          </div>
          
          <p className="text-center text-[10px] text-gray-400 dark:text-gray-600 mt-3 font-medium opacity-60">
             هوشی ممکن است اشتباه کند. اطلاعات مهم را بررسی کنید.
          </p>
       </div>
    </div>
  );

  const LogoIconOnly = () => (
    <div className="text-brand-500">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="M4.93 4.93l1.41 1.41" />
        <path d="M17.66 17.66l1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="M4.93 19.07l1.41-1.41" />
        <path d="M17.66 6.34l1.41-1.41" />
        <path d="M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5 5 5 5 0 0 1 5-5z" />
      </svg>
    </div>
  );

  return (
    <>
      <ToastContainer toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onLogin={(u) => { setUser(u); addToast(`خوش آمدید ${u.name}`, 'success'); }} />
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} settings={settings} updateSettings={(s) => setSettings(prev => ({...prev, ...s}))} />
      
      <Drawer />
      
      {/* Top Header */}
      <header className={`fixed top-0 left-0 right-0 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md z-[30] h-16 border-b border-gray-100/50 dark:border-gray-800/50 flex items-center justify-between px-4 transition-all ${activeTab === 'image' ? 'hidden md:flex' : ''}`}>
         <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setActiveTab('chat'); setCurrentSessionId(null); setMessages([]); }}>
           <Logo />
         </div>
         
         <div className="flex items-center gap-2">
           <div className="relative hidden md:block">
             <button 
                onClick={() => setShowModelSelector(!showModelSelector)}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-full text-xs font-bold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
             >
                <Sparkles size={12} className={selectedModel === 'pro' ? "text-purple-500" : "text-brand-500"} />
                {selectedModel === 'flash' ? 'Hoshi Flash 2.5' : 'Hoshi Pro 3.0'}
                <ChevronDown size={12} className="text-gray-400" />
             </button>
             
             {showModelSelector && (
               <>
                 <div className="fixed inset-0 z-[35]" onClick={() => setShowModelSelector(false)} />
                 <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 p-1 z-[36] overflow-hidden animate-fade-in">
                    <button onClick={() => { setSelectedModel('flash'); setShowModelSelector(false); }} className={`w-full text-right px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between text-gray-800 dark:text-gray-200 ${selectedModel === 'flash' ? 'bg-gray-100 dark:bg-gray-700' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                       <span className="flex items-center gap-2"><Sparkles size={12} className="text-brand-500"/> Flash (سریع)</span>
                       {selectedModel === 'flash' && <Check size={12} className="text-brand-500"/>}
                    </button>
                    <button onClick={() => { setSelectedModel('pro'); setShowModelSelector(false); }} className={`w-full text-right px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between text-gray-800 dark:text-gray-200 ${selectedModel === 'pro' ? 'bg-gray-100 dark:bg-gray-700' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                       <span className="flex items-center gap-2"><Sparkles size={12} className="text-purple-500"/> Pro (هوشمند)</span>
                       {selectedModel === 'pro' && <Check size={12} className="text-purple-500"/>}
                    </button>
                 </div>
               </>
             )}
           </div>
           
           <button onClick={() => setIsMenuOpen(true)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300 transition-colors">
             <Menu className="w-6 h-6" />
           </button>
         </div>
      </header>

      <main className="bg-white dark:bg-[#121212] min-h-screen transition-colors">
        {activeTab === 'chat' && (!currentSessionId && messages.length === 0 ? renderLanding() : renderChat())}
        {activeTab === 'image' && renderImageGen()}
        {(activeTab === 'video' || activeTab === 'music') && (
           <div className="flex flex-col items-center justify-center min-h-screen pt-20 px-6 text-center animate-fade-in">
              <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
                {activeTab === 'video' ? <Video size={40} className="text-red-400" /> : <Music size={40} className="text-purple-400" />}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">به زودی...</h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-xs mb-8 leading-7">ما در حال توسعه مدل‌های پیشرفته برای این بخش هستیم. منتظر خبرهای هیجان‌انگیز باشید!</p>
              <button onClick={() => setActiveTab('chat')} className="px-8 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors shadow-lg">
                بازگشت به خانه
              </button>
           </div>
        )}
      </main>

      {/* Input only on chat/landing */}
      {activeTab === 'chat' && renderInputArea()}
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);