export default `import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { 
  collection, onSnapshot, query, orderBy, addDoc, doc, 
  deleteDoc, updateDoc, limit, setDoc, where, getDocs
} from 'firebase/firestore';
import { db } from './firebase';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Video, Book, Category, SubscriptionPlan, View, ForumMessage, AppNotification, Comment, Post, DurationUnit, Season } from './types';
import { 
  Home, Flame, MessageSquare, Lock, Settings, Trash2, X, Send, BookOpen, 
  ChevronLeft, Bell, ShieldCheck, Play, PhoneCall, Info, Globe2, ShieldAlert, MessageCircle, ExternalLink, UserPlus, Calendar, Edit3, Newspaper, Reply, LogOut, HardDrive, Camera,
  Video as VideoIcon, UserCircle, Search, Download, Share2, Layers
} from 'lucide-react';

const LOGO_URL = "https://images.unsplash.com/photo-1578632292335-df3abbb0d586?auto=format&fit=crop&q=80&w=1000"; 

const formatEmbedUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  
  try {
    // If it's already an embed URL, return it
    if (url.includes('/embed/') || url.includes('/preview') || url.includes('player.') || url.includes('videoembed')) return url;

    const uri = new URL(url);
    
    // YouTube
    if (uri.hostname.includes('youtube.com') || uri.hostname.includes('youtu.be')) {
      let videoId = '';
      if (uri.pathname.includes('/shorts/')) {
        videoId = uri.pathname.split('/shorts/')[1].split('/')[0].split('?')[0];
      } else if (uri.searchParams.has('v')) {
        videoId = uri.searchParams.get('v')!;
      } else if (uri.hostname.includes('youtu.be')) {
        videoId = uri.pathname.split('/')[1];
      }
      if (videoId) return \`https://www.youtube.com/embed/\${videoId}?autoplay=0&rel=0&modestbranding=1&enablejsapi=1&origin=\${window.location.origin}\`;
    }
    
    // Facebook
    if (uri.hostname.includes('facebook.com')) {
      return \`https://www.facebook.com/plugins/video.php?href=\${encodeURIComponent(url)}&show_text=0&width=560\`;
    }
    
    // TikTok
    if (uri.hostname.includes('tiktok.com')) {
      const parts = uri.pathname.split('/');
      const videoId = parts[parts.length - 1] || parts[parts.length - 2];
      if (videoId && !isNaN(Number(videoId))) {
        return \`https://www.tiktok.com/embed/v2/\${videoId}\`;
      }
    }
    
    // Instagram
    if (uri.hostname.includes('instagram.com')) {
      let cleanUrl = url.split('?')[0];
      if (!cleanUrl.endsWith('/')) cleanUrl += '/';
      return \`\${cleanUrl}embed\`;
    }

    // Google Drive
    if (uri.hostname.includes('drive.google.com')) {
      return url.replace(/\\/view(\\?.*)?$/, '/preview').replace(/\\/edit(\\?.*)?$/, '/preview');
    }
    
    // Dailymotion
    if (uri.hostname.includes('dailymotion.com') || uri.hostname.includes('dai.ly')) {
       const videoId = uri.hostname.includes('dai.ly') ? uri.pathname.split('/')[1] : uri.pathname.split('/video/')[1]?.split('_')[0];
       if (videoId) return \`https://www.dailymotion.com/embed/video/\${videoId}\`;
    }

    // Vimeo
    if (uri.hostname.includes('vimeo.com')) {
      const videoId = uri.pathname.split('/').pop();
      if (videoId) return \`https://player.vimeo.com/video/\${videoId}\`;
    }

    // OK.ru
    if (uri.hostname.includes('ok.ru')) {
      const videoId = uri.pathname.split('/').pop();
      if (videoId) return \`https://ok.ru/videoembed/\${videoId}\`;
    }

  } catch (e) {
    return url;
  }
  return url;
};

const translations = {
  ar: {
    siteName: "عملاق4الانيمي", home: "الرئيسية", premium: "بوابة العمالقة", novels: "خزانة الروايات", forum: "مجلس العمالقة", notifications: "التنبيهات", admin: "وحدة القيادة", superGiant: "حصريات النخبة", freeVideos: "فيديوهات متاحة", freeNovels: "روايات متاحة", superNovels: "روايات النخبة", back: "رجوع", send: "إرسال", subStatus: "حالة الاشتراك", active: "نشط", expired: "منتهي", days: "أيام", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية", loginTitle: "بوابة دخول العمالقة", yourName: "اسم العملاق", enterWorld: "دخول عالم العمالقة", contactUs: "اتصل بنا", aboutUs: "من نحن",    privacyPolicy: "الخصوصية والأمان", joinUs: "انضم إلينا", dir: "rtl", lang: "العربية", subType: "نوع الباقة", timeLeft: "الوقت المتبقي", subscribeNow: "تفعيل العملاق الآن", le: "جنية", viewFromSource: "المشاهدة من المصدر", viewOriginal: "المشغل الأصلي", comments: "التعليقات", writeComment: "اكتب تعليقك هنا...", forumPlaceholder: "اكتب رسالة للمجلس...", reply: "رد", edit: "تعديل", delete: "حذف", unit: "الوحدة", price: "السعر", duration: "المدة", addBtn: "إضافة الآن", postsTitle: "المنشورات", management: "إدارة", requests: "الطلبات", content: "المحتوى", plans: "الباقات", users: "الأعضاء", posts: "المنشورات", elite: "النخبة", free: "متاح", loginPrompt: "الوصول للعمالقة فقط", approve: "تفعيل", forumMgmt: "المجلس", noRequests: "لا توجد طلبات حالياً", noMessages: "لا توجد رسائل في المجلس", uploadImg: "رفع صورة", imgLink: "رابط صورة", deleteAll: "حذف الكل", subscribePrompt: "اشترك في باقة لتستفيد من الميزات العملاقة", profile: "ملف العملاق", logout: "تسجيل خروج", requestsTab: "الطلبات", contentTab: "المحتوى", plansTab: "الباقات", usersTab: "الأعضاء", forumTab: "المجلس", commentsTab: "التعليقات", adminRank: "ملك العمالقة", userRank: "عملاق", forumLocked: "هذا المجلس مخصص للعمالقة المشتركين فقط. فعل اشتراكك لتنضم إلينا!", replyTo: "رد على", mute: "كتم المراسلة", unmute: "إلغاء الكتم", ban: "طرد العملاق", unban: "إعادة العملاق", uploadFromDevice: "من الجهاز", uploadFromUrl: "رابط خارجي", timeLeftShort: "متبقي", sourceUrl: "رابط المصدر", months: "أشهر", terms: "الشروط والأحكام", cookieConsent: "نحن نستخدم ملفات تعريف الارتباط لتحسين تجربتك. باستخدامك لموقعنا، فإنك توافق على ذلك.", accept: "موافق",
    yourAccount: "حسابك", linkKey: "مفتاح الربط", loginWithKey: "الدخول بمفتاح الربط", enterKey: "أدخل مفتاح الربط الخاص بك", copyKey: "نسخ المفتاح", keyCopied: "تم النسخ!", keyLogin: "دخول بالمفتاح",
    seasons: "المواسم والمجموعات", addSeason: "إضافة موسم", selectVideos: "اختر الفيديوهات", seasonName: "اسم الموسم", seasonDesc: "وصف الموسم", seasonCover: "غلاف الموسم", search: "بحث", download: "تنزيل", share: "مشاركة", allowDownload: "السماح بالتنزيل", searchPlaceholder: "ابحث عن فيديو، باقة، منشور، أو موسم...", noResults: "لا توجد نتائج للبحث", seasonsTab: "المواسم",
    settingsTab: "الإعدادات", downloadProject: "تنزيل ملفات المشروع", adminNameLabel: "اسم ملك العمالقة (الأدمن)", saveSettings: "حفظ الإعدادات"
  },
  en: {
    siteName: "Anime4Giant", home: "Home", premium: "Giants Portal", novels: "Novels Vault", forum: "Giants Council", notifications: "Notifications", admin: "Control Unit", superGiant: "Elite Exclusives", freeVideos: "Free Videos", freeNovels: "Free Novels", superNovels: "Elite Novels", back: "Back", send: "Send", subStatus: "Subscription", active: "Active", expired: "Expired", days: "Days", hours: "Hrs", minutes: "Min", seconds: "Sec", loginTitle: "Giants Login", yourName: "Your Name", enterWorld: "Enter World", contactUs: "Contact", aboutUs: "About Us", privacyPolicy: "Privacy Policy", joinUs: "Join Us", dir: "ltr", lang: "English", subType: "Plan", timeLeft: "Time Left", subscribeNow: "Activate Now", le: "EGP", viewFromSource: "View from Source", viewOriginal: "Original", comments: "Comments", writeComment: "Comment...", forumPlaceholder: "Message to council...", reply: "Reply", edit: "Edit", delete: "Delete", unit: "Unit", price: "Price", duration: "Duration", addBtn: "Add Now", postsTitle: "Posts", management: "Management", requests: "Requests", content: "Content", plans: "Plans", users: "Users", posts: "Posts", elite: "Elite", free: "Free", loginPrompt: "Giants Only", approve: "Approve", forumMgmt: "Council", noRequests: "No requests", noMessages: "No messages", uploadImg: "Upload", imgLink: "Image Link", deleteAll: "Delete All", subscribePrompt: "Subscribe to benefit from giant features", profile: "Profile", logout: "Logout", requestsTab: "Requests", contentTab: "Content", plansTab: "Plans", usersTab: "Users", forumTab: "Council", commentsTab: "Comments", adminRank: "Giants King", userRank: "Giant", forumLocked: "Subscribed giants only!", replyTo: "Reply to", mute: "Mute", unmute: "Unmute", ban: "Ban", unban: "Unban", uploadFromDevice: "Device", uploadFromUrl: "External URL", timeLeftShort: "Left", sourceUrl: "Source URL", months: "Months", terms: "Terms & Conditions", cookieConsent: "We use cookies to improve your experience. By using our site, you agree to this.", accept: "Accept",
    yourAccount: "Account", linkKey: "Link Key", loginWithKey: "Login with Key", enterKey: "Enter your link key", copyKey: "Copy Key", keyCopied: "Copied!", keyLogin: "Key Login",
    seasons: "Seasons & Collections", addSeason: "Add Season", selectVideos: "Select Videos", seasonName: "Season Name", seasonDesc: "Description", seasonCover: "Cover Image", search: "Search", download: "Download", share: "Share", allowDownload: "Allow Download", searchPlaceholder: "Search for video, plan, post, or season...", noResults: "No results found", seasonsTab: "Seasons",
    settingsTab: "Settings", downloadProject: "Download Project Files", adminNameLabel: "Giants King Name (Admin)", saveSettings: "Save Settings"
  }
};

const AppContext = createContext<any>(null);

const useFileToBase64 = () => {
  return (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };
};

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentView, setCurrentView] = useState<View>('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<any>(null);
  const [selectedSeason, setSelectedSeason] = useState<Season | null>(null);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [showLogin, setShowLogin] = useState(false);
  const [isLogged, setIsLogged] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [cookieAccepted, setCookieAccepted] = useState(localStorage.getItem('cookie_accepted') === 'true');
  const [searchQuery, setSearchQuery] = useState("");
  const [adminName, setAdminName] = useState('يسى فرح ملك العمالقه');

  const loginWithLinkKey = async (key: string) => {
    const q = query(collection(db, 'users'), where('linkKey', '==', key));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const userData = snap.docs[0].data();
      const userId = snap.docs[0].id;
      localStorage.setItem('giant_user_id', userId);
      localStorage.setItem('giant_logged', 'true');
      window.location.reload(); // Reload to apply new user ID
      return true;
    }
    return false;
  };

  useEffect(() => {
    const currentLang = (translations as any)[language];
    document.documentElement.dir = currentLang.dir;
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    let savedId = localStorage.getItem('giant_user_id');
    if (localStorage.getItem('giant_logged') === 'true') setIsLogged(true);
    if (!savedId) { savedId = "user_" + Date.now(); localStorage.setItem('giant_user_id', savedId); }

    const unsubUser = onSnapshot(doc(db, 'users', savedId), async (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.isBanned) { 
          alert("أنت مطرود من هذه مملكة."); 
          setIsLogged(false); 
          localStorage.setItem('giant_logged', 'false');
          return; 
        }
        
        // Ensure linkKey exists for existing users
        if (!data.linkKey) {
          const linkKey = "GK-" + Math.random().toString(36).substring(2, 10).toUpperCase();
          await updateDoc(doc(db, 'users', savedId), { linkKey });
        }

        setUser({ id: snap.id, ...data });
        if (data.name === adminName || data.name === 'يسى فرح ملك العمالقه') setIsAdmin(true);
        else setIsAdmin(false);

        if (data.isSubscribed && data.subscriptionEndDate && Number(data.subscriptionEndDate) < Date.now()) {
          await updateDoc(doc(db, 'users', savedId), { isSubscribed: false, subscriptionEndDate: 0 });
        }
      } else {
        const linkKey = "GK-" + Math.random().toString(36).substring(2, 10).toUpperCase();
        const newUser = { id: savedId, name: 'عملاق جديد', photoUrl: LOGO_URL, isSubscribed: false, createdAt: Date.now(), dismissedNotifications: [], linkKey };
        setUser(newUser as any);
        await setDoc(doc(db, 'users', savedId), newUser);
      }
      setLoading(false);
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'admin'), (snap) => {
      if (snap.exists()) {
        setAdminName(snap.data().name);
      }
    });

    onSnapshot(query(collection(db, 'videos'), orderBy('createdAt', 'desc')), s => setVideos(s.docs.map(d => ({id:d.id, ...d.data()} as any))));
    onSnapshot(query(collection(db, 'books'), orderBy('createdAt', 'desc')), s => setBooks(s.docs.map(d => ({id:d.id, ...d.data()} as any))));
    onSnapshot(query(collection(db, 'seasons'), orderBy('createdAt', 'desc')), s => setSeasons(s.docs.map(d => ({id:d.id, ...d.data()} as any))));
    onSnapshot(collection(db, 'subscription_plans'), s => setPlans(s.docs.map(d => ({id:d.id, ...d.data()} as any))));
    onSnapshot(query(collection(db, 'notifications'), orderBy('timestamp', 'desc')), s => setNotifications(s.docs.map(d => ({id:d.id, ...d.data()} as any))));
    onSnapshot(query(collection(db, 'posts'), orderBy('timestamp', 'desc')), s => setPosts(s.docs.map(d => ({id:d.id, ...d.data()} as any))));

    return () => { unsubUser(); unsubSettings(); };
  }, [adminName]);

  useEffect(() => {
    let interval: any;
    if (user?.isSubscribed && typeof user?.subscriptionEndDate === 'number' && user.subscriptionEndDate > 0) {
      interval = setInterval(() => {
        const diff = Number(user.subscriptionEndDate) - Date.now();
        if (diff <= 0) { 
          setRemainingMs(0); 
          if (interval) clearInterval(interval); 
        } else { 
          setRemainingMs(diff); 
        }
      }, 1000);
    } else { 
      setRemainingMs(0); 
    }
    return () => { if (interval) clearInterval(interval); };
  }, [user]);

  return (
    <AppContext.Provider value={{ 
      user, videos, books, seasons, plans, notifications, currentView, setView: setCurrentView, 
      isAdmin, loading, t: (translations as any)[language], selectedMedia, setSelectedMedia,
      selectedSeason, setSelectedSeason,
      language, setLanguage, remainingMs, showLogin, setShowLogin, isLogged, setIsLogged, 
      posts, isMenuOpen, setIsMenuOpen, cookieAccepted, setCookieAccepted, loginWithLinkKey,
      searchQuery, setSearchQuery, adminName
    }}>
      {children}
    </AppContext.Provider>
  );
};

const YourAccount = () => {
  const { t, user, isAdmin, remainingMs } = useContext(AppContext);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(user?.linkKey || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return \`\${d}\${t.days} \${h}:\${m}:\${sec}\`;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-20 px-4">
      <div className="text-center space-y-6">
        <div className="relative inline-block">
          <img src={user?.photoUrl || LOGO_URL} className="w-32 h-32 sm:w-48 sm:h-48 rounded-[2rem] sm:rounded-[3rem] border-4 border-red-600 shadow-2xl object-cover mx-auto" />
          <div className="absolute -bottom-2 -right-2 bg-red-600 text-white p-2 rounded-xl shadow-lg">
            <ShieldCheck size={20} />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-5xl font-black text-white logo-text-glow">{user?.name}</h2>
          <p className="text-red-500 font-black uppercase tracking-widest text-xs sm:text-sm">{isAdmin ? t.adminRank : t.userRank}</p>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="bg-white/5 border border-white/10 p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-500 font-black uppercase text-[10px]">{t.subStatus}</span>
            <span className={\`px-3 py-1 rounded-full text-[10px] font-black uppercase \${user?.isSubscribed ? 'bg-green-600/20 text-green-500' : 'bg-red-600/20 text-red-500'}\`}>
              {user?.isSubscribed ? t.active : t.expired}
            </span>
          </div>
          {user?.isSubscribed && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-black uppercase text-[10px]">{t.subType}</span>
                <span className="text-white font-black text-sm">{user.subscriptionType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-black uppercase text-[10px]">{t.timeLeft}</span>
                <span className="text-white font-mono text-sm">{remainingMs > 0 ? formatTime(remainingMs) : "00:00:00"}</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 p-6 rounded-3xl space-y-4">
          <label className="text-gray-500 font-black uppercase text-[10px] block">{t.linkKey}</label>
          <div className="flex gap-2">
            <div className="flex-1 bg-black/40 border border-white/5 p-4 rounded-xl text-white font-mono text-xs sm:text-sm break-all flex items-center justify-center">
              {user?.linkKey}
            </div>
            <button onClick={copyToClipboard} className="bg-red-600 text-white px-4 rounded-xl hover:bg-red-700 transition-all active:scale-95">
              {copied ? <ShieldCheck size={18} /> : <ExternalLink size={18} />}
            </button>
          </div>
          <p className="text-[9px] text-gray-600 font-medium text-center leading-relaxed">
            {t.dir === 'rtl' 
              ? "استخدم هذا المفتاح للدخول إلى حسابك من أي جهاز آخر. حافظ عليه سراً!" 
              : "Use this key to access your account from any other device. Keep it secret!"}
          </p>
        </div>
      </div>
    </div>
  );
};

const FileInput = ({ label, onValueChange, placeholder, value }: { label: string, onValueChange: (val: string) => void, placeholder: string, value?: string }) => {
  const [mode, setMode] = useState<'url' | 'device'>('url');
  const fileRef = useRef<HTMLInputElement>(null);
  const fileToBase64 = useFileToBase64();

  const handleDevice = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const b64 = await fileToBase64(file as File);
      onValueChange(b64);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <label className="text-xs font-black uppercase text-gray-500">{label}</label>
        <div className="flex gap-2">
          <button onClick={() => setMode('url')} className={\`p-1 px-3 rounded-lg text-[9px] font-black uppercase transition-all \${mode === 'url' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-600'}\`}><Globe2 size={12} className="inline mr-1"/> URL</button>
          <button onClick={() => setMode('device')} className={\`p-1 px-3 rounded-lg text-[9px] font-black uppercase transition-all \${mode === 'device' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-600'}\`}><HardDrive size={12} className="inline mr-1"/> Device</button>
        </div>
      </div>
      {mode === 'url' ? (
        <input value={value} placeholder={placeholder} onChange={e => onValueChange(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none focus:border-red-600 transition-all text-xs" />
      ) : (
        <div onClick={() => fileRef.current?.click()} className="w-full bg-white/5 border-2 border-dashed border-white/10 p-4 rounded-xl text-center cursor-pointer hover:border-red-600/50 transition-all text-gray-500 text-[10px]">
          {value ? "تم اختيار ملف" : "Click to Upload From Device"}
          <input type="file" ref={fileRef} className="hidden" onChange={handleDevice} />
        </div>
      )}
    </div>
  );
};

const AdminPanel = () => {
  const { t, videos, books, plans, isAdmin, posts, notifications, seasons, adminName } = useContext(AppContext);
  const [tab, setTab] = useState<'requests' | 'content' | 'plans' | 'users' | 'posts' | 'comments' | 'notifs' | 'seasons' | 'settings'>('requests');
  const [reqs, setReqs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const fileToBase64 = useFileToBase64();
  
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [newPost, setNewPost] = useState<{title: string, content: string, images: string[], sourceUrl: string}>({ title: "", content: "", images: [], sourceUrl: "" });
  const [editingVidId, setEditingVidId] = useState<string | null>(null);
  const [newVid, setNewVid] = useState({ title: "", description: "", thumbnailUrl: "", videoUrl: "", sourceUrl: "", category: 'open' as Category, allowDownload: false });
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [newBook, setNewBook] = useState({ title: "", description: "", thumbnailUrl: "", bookUrl: "", sourceUrl: "", category: 'open' as Category, allowDownload: false });
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [newPlan, setNewPlan] = useState({ name: "", price: 0, whatsapp: "", duration: 30, unit: 'days' as DurationUnit });
  const [editingSeasonId, setEditingSeasonId] = useState<string | null>(null);
  const [newSeason, setNewSeason] = useState({ title: "", description: "", thumbnailUrl: "", category: 'open' as Category, videoIds: [] as string[] });
  const [allComments, setAllComments] = useState<any[]>([]);
  const [newAdminName, setNewAdminName] = useState(adminName);

  useEffect(() => {
    setNewAdminName(adminName);
  }, [adminName]);

  const downloadProjectFiles = async () => {
    const zip = new JSZip();
    const files = [
      'App.tsx', 'firebase.ts', 'index.html', 'index.tsx', 'metadata.json', 
      'package.json', 'tsconfig.json', 'types.ts', 'vite.config.ts', '.gitignore',
      'netlify.toml', '.nvmrc'
    ];
    
    for (const file of files) {
      try {
        // Use ?raw to get the original source code from Vite dev server
        const response = await fetch(\`/\${file}\${file.match(/\\.(tsx?|jsx?|css)$/) ? '?raw' : ''}\`);
        if (response.ok) {
          let content = await response.text();
          // If Vite wrapped it in a JS module (happens with ?raw sometimes), unwrap it
          if (content.startsWith('export default "') && content.endsWith('"')) {
            content = JSON.parse(content.replace('export default ', '').replace(/;$/, ''));
          }
          zip.file(file, content);
        }
      } catch (err) {
        console.error(\`Failed to fetch \${file}\`, err);
      }
    }

    // Add public/_redirects
    zip.file('public/_redirects', '/* /index.html 200');
    
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'anime4giant_project.zip');
  };

  const saveSettings = async () => {
    if (!newAdminName) return;
    await setDoc(doc(db, 'settings', 'admin'), { name: newAdminName });
    alert(t.saveSettings);
  };

  useEffect(() => {
    if (!isAdmin) return;
    onSnapshot(query(collection(db, 'subscription_requests'), orderBy('timestamp', 'desc')), s => setReqs(s.docs.map(d => ({id:d.id, ...d.data()}))));
    onSnapshot(collection(db, 'users'), s => setUsers(s.docs.map(d => ({id:d.id, ...d.data()}))));
    onSnapshot(query(collection(db, 'comments'), orderBy('timestamp', 'desc')), s => setAllComments(s.docs.map(d => ({id:d.id, ...d.data()}))));
  }, [isAdmin]);

  const handlePostImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 30);
    const b64s = await Promise.all(files.map(f => fileToBase64(f as File)));
    setNewPost(p => ({ ...p, images: [...p.images, ...b64s].slice(0, 30) }));
  };

  const savePost = async () => {
    if (!newPost.title || !newPost.content) return;
    if (editingPostId) {
      await updateDoc(doc(db, 'posts', editingPostId), { ...newPost });
      setEditingPostId(null);
    } else {
      await addDoc(collection(db, 'posts'), { ...newPost, timestamp: Date.now(), adminName: t.adminRank });
    }
    setNewPost({ title: "", content: "", images: [], sourceUrl: "" });
    alert("تم الحفظ بنجاح!");
  };

  const saveVideo = async () => {
    if (!newVid.title || !newVid.videoUrl) return;
    if (editingVidId) {
      await updateDoc(doc(db, 'videos', editingVidId), { ...newVid });
      setEditingVidId(null);
    } else {
      await addDoc(collection(db, 'videos'), { ...newVid, createdAt: Date.now() });
    }
    setNewVid({ title: "", description: "", thumbnailUrl: "", videoUrl: "", sourceUrl: "", category: 'open' });
    alert("تم الحفظ!");
  };

  const saveBook = async () => {
    if (!newBook.title || !newBook.bookUrl) return;
    if (editingBookId) {
      await updateDoc(doc(db, 'books', editingBookId), { ...newBook });
      setEditingBookId(null);
    } else {
      await addDoc(collection(db, 'books'), { ...newBook, createdAt: Date.now() });
    }
    setNewBook({ title: "", description: "", thumbnailUrl: "", bookUrl: "", sourceUrl: "", category: 'open' });
    alert("تم الحفظ!");
  };

  const savePlan = async () => {
    if (!newPlan.name || !newPlan.price) return;
    if (editingPlanId) {
      await updateDoc(doc(db, 'subscription_plans', editingPlanId), { ...newPlan });
      setEditingPlanId(null);
    } else {
      await addDoc(collection(db, 'subscription_plans'), { ...newPlan, createdAt: Date.now() });
    }
    setNewPlan({ name: "", price: 0, whatsapp: "", duration: 30, unit: 'days' });
    alert("تم الحفظ!");
  };

  const saveSeason = async () => {
    if (!newSeason.title || !newSeason.thumbnailUrl) return;
    if (editingSeasonId) {
      await updateDoc(doc(db, 'seasons', editingSeasonId), { ...newSeason });
      setEditingSeasonId(null);
    } else {
      await addDoc(collection(db, 'seasons'), { ...newSeason, createdAt: Date.now() });
    }
    setNewSeason({ title: "", description: "", thumbnailUrl: "", category: 'open', videoIds: [] });
    alert("تم حفظ الموسم!");
  };

  const approveUser = async (req: any) => {
    const plan = plans.find((p: any) => p.name === req.planType);
    if (!plan) return;
    let end = Date.now();
    const mult = plan.unit === 'months' ? 2592000000 : plan.unit === 'days' ? 86400000 : plan.unit === 'hours' ? 3600000 : 60000;
    end += plan.duration * mult;
    await updateDoc(doc(db, 'users', req.userId), { isSubscribed: true, subscriptionType: plan.name, subscriptionEndDate: end });
    await deleteDoc(doc(db, 'subscription_requests', req.id));
    await addDoc(collection(db, 'notifications'), { title: "تفعيل العملاق!", message: \`تم تفعيل باقة \${plan.name} بنجاح. استمتع يا بطل!\`, targetId: "home", targetType: "post", timestamp: Date.now() });
  };

  if (!isAdmin) return <div className="h-60 flex items-center justify-center font-black text-red-600 uppercase tracking-widest animate-shake">God Mode Required</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-32 pt-4 px-2 animate-fade-in">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-9 gap-2">
        {(['requests', 'content', 'seasons', 'plans', 'posts', 'users', 'comments', 'notifs', 'settings'] as const).map(k => (
          <button key={k} onClick={() => setTab(k)} className={\`py-3 px-1 rounded-xl font-black text-[9px] uppercase transition-all duration-300 border border-white/10 \${tab === k ? 'bg-red-600 text-white shadow-lg border-red-500 scale-105' : 'bg-black/20 text-gray-500 hover:bg-white/5'}\`}>
            {t[\`\${k}Tab\`] || k}
          </button>
        ))}
      </div>

      {tab === 'requests' && (
        <div className="grid gap-4">
          <h2 className="text-xl font-black uppercase text-white mb-4 border-r-4 border-red-600 pr-4">{t.requestsTab}</h2>
          {reqs.length === 0 ? (
            <div className="p-10 text-center opacity-30 font-black text-xs uppercase">{t.noRequests}</div>
          ) : reqs.map(r => (
            <div key={r.id} className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-center sm:text-right">
                <p className="font-black text-white text-lg">{r.userName}</p>
                <p className="text-red-500 text-[10px] font-black uppercase">{r.planType}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => approveUser(r)} className="bg-green-600 px-6 py-2 rounded-xl text-[10px] font-black uppercase shadow-lg">موافقة</button>
                <button onClick={() => deleteDoc(doc(db, 'subscription_requests', r.id))} className="bg-red-600/20 text-red-600 border border-red-600/30 px-6 py-2 rounded-xl text-[10px] font-black uppercase">رفض</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="grid gap-4">
          <h2 className="text-xl font-black uppercase text-white mb-4 border-r-4 border-red-600 pr-4">{t.usersTab}</h2>
          {users.map(u => (
            <div key={u.id} className="bg-black/40 backdrop-blur-xl p-5 rounded-[2rem] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 group hover:border-red-600/30 transition-all shadow-xl">
              <div className="flex items-center gap-4">
                <img src={u.photoUrl} className="w-12 h-12 rounded-xl border-2 border-red-600/20 object-cover" />
                <div>
                  <h4 className="font-black text-white text-base">{u.name}</h4>
                  <p className="text-[9px] text-red-500 uppercase">{u.isSubscribed ? \`\${u.subscriptionType}\` : t.free}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                <button onClick={() => updateDoc(doc(db, 'users', u.id), { isMuted: !u.isMuted })} className={\`p-2 px-4 rounded-lg text-[9px] font-black uppercase transition-all \${u.isMuted ? 'bg-gray-600 text-white' : 'bg-yellow-600/20 text-yellow-600 border border-yellow-600/30'}\`}>
                   {u.isMuted ? t.unmute : t.mute}
                </button>
                <button onClick={() => updateDoc(doc(db, 'users', u.id), { isBanned: !u.isBanned })} className={\`p-2 px-4 rounded-lg text-[9px] font-black uppercase transition-all \${u.isBanned ? 'bg-white/5 text-green-500' : 'bg-red-600/20 text-red-600 border border-red-600/30'}\`}>
                   {u.isBanned ? t.unban : t.ban}
                </button>
                <button onClick={() => deleteDoc(doc(db, 'users', u.id))} className="bg-white/5 p-2 rounded-lg text-gray-500 hover:text-red-600 transition-all">
                   <Trash2 size={16}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'content' && (
        <div className="space-y-16">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="glass-effect p-6 sm:p-8 rounded-[2.5rem] space-y-6">
              <h3 className="text-xl font-black text-white flex items-center gap-3 border-b border-white/10 pb-4"><VideoIcon className="text-red-600"/> {editingVidId ? "تعديل فيديو" : "إضافة فيديو جديد"}</h3>
              <input placeholder="العنوان" value={newVid.title} onChange={e => setNewVid({...newVid, title: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-xs outline-none" />
              <textarea placeholder="الوصف" value={newVid.description} onChange={e => setNewVid({...newVid, description: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl h-20 text-white text-xs outline-none" />
              <FileInput label="الفيديو (YouTube/External)" placeholder="رابط الفيديو" value={newVid.videoUrl} onValueChange={(val) => setNewVid({...newVid, videoUrl: val})} />
              <FileInput label="الصورة المصغرة" placeholder="رابط الصورة" value={newVid.thumbnailUrl} onValueChange={(val) => setNewVid({...newVid, thumbnailUrl: val})} />
              <input placeholder={t.sourceUrl} value={newVid.sourceUrl} onChange={e => setNewVid({...newVid, sourceUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-xs" />
              <select value={newVid.category} onChange={e => setNewVid({...newVid, category: e.target.value as any})} className="w-full bg-black border border-white/10 p-3 rounded-xl text-white text-xs">
                <option value="open">متاح للجميع</option>
                <option value="super">خاص بالنخبة</option>
              </select>
              <div className="flex items-center gap-2 px-2">
                <input type="checkbox" checked={newVid.allowDownload} onChange={e => setNewVid({...newVid, allowDownload: e.target.checked})} className="accent-red-600" />
                <span className="text-xs text-gray-400">{t.allowDownload}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={saveVideo} className="flex-1 bg-red-600 py-3 rounded-xl font-black uppercase text-[10px] shadow-lg shadow-red-600/20 text-white">{editingVidId ? "حفظ التعديلات" : "إضافة فيديو"}</button>
                {editingVidId && <button onClick={() => { setEditingVidId(null); setNewVid({ title: "", description: "", thumbnailUrl: "", videoUrl: "", sourceUrl: "", category: 'open' }); }} className="bg-white/10 px-4 rounded-xl text-[10px] font-black uppercase text-white">إلغاء</button>}
              </div>
            </div>
            <div className="glass-effect p-6 sm:p-8 rounded-[2.5rem] space-y-6">
              <h3 className="text-xl font-black text-white flex items-center gap-3 border-b border-white/10 pb-4"><BookOpen className="text-red-600"/> {editingBookId ? "تعديل رواية" : "إضافة رواية جديدة"}</h3>
              <input placeholder="العنوان" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-xs outline-none" />
              <textarea placeholder="الوصف" value={newBook.description} onChange={e => setNewBook({...newBook, description: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl h-20 text-white text-xs outline-none" />
              <FileInput label="الرواية (Google Drive/PDF)" placeholder="رابط الرواية" value={newBook.bookUrl} onValueChange={(val) => setNewBook({...newBook, bookUrl: val})} />
              <FileInput label="الصورة المصغرة" placeholder="رابط الصورة" value={newBook.thumbnailUrl} onValueChange={(val) => setNewBook({...newBook, thumbnailUrl: val})} />
              <input placeholder={t.sourceUrl} value={newBook.sourceUrl} onChange={e => setNewBook({...newBook, sourceUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-xs" />
              <select value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value as any})} className="w-full bg-black border border-white/10 p-3 rounded-xl text-white text-xs">
                <option value="open">متاح للجميع</option>
                <option value="super">خاص بالنخبة</option>
              </select>
              <div className="flex items-center gap-2 px-2">
                <input type="checkbox" checked={newBook.allowDownload} onChange={e => setNewBook({...newBook, allowDownload: e.target.checked})} className="accent-red-600" />
                <span className="text-xs text-gray-400">{t.allowDownload}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={saveBook} className="flex-1 bg-red-600 py-3 rounded-xl font-black uppercase text-[10px] shadow-lg shadow-red-600/20 text-white">{editingBookId ? "حفظ التعديلات" : "إضافة رواية"}</button>
                {editingBookId && <button onClick={() => { setEditingBookId(null); setNewBook({ title: "", description: "", thumbnailUrl: "", bookUrl: "", sourceUrl: "", category: 'open' }); }} className="bg-white/10 px-4 rounded-xl text-[10px] font-black uppercase text-white">إلغاء</button>}
              </div>
            </div>
          </div>
          <div className="space-y-8">
            <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">إدارة المحتوى الحالي</h3>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...videos, ...books].map((item: any) => (
                <div key={item.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col justify-between group">
                  <div className="flex items-center gap-3 overflow-hidden mb-3">
                    <img src={item.thumbnailUrl || LOGO_URL} className="w-10 h-10 rounded-lg object-cover border border-white/10" />
                    <span className="text-[10px] font-black text-white truncate">{item.title}</span>
                  </div>
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => {
                      if ('videoUrl' in item) {
                        setEditingVidId(item.id);
                        setNewVid({...item});
                      } else {
                        setEditingBookId(item.id);
                        setNewBook({...item});
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"><Edit3 size={14}/></button>
                    <button onClick={() => deleteDoc(doc(db, 'videoUrl' in item ? 'videos' : 'books', item.id))} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'posts' && (
        <div className="space-y-12">
           <div className="bg-black/40 backdrop-blur-3xl p-6 sm:p-10 rounded-[2.5rem] sm:rounded-[4rem] border border-white/5 space-y-6">
              <h3 className="text-2xl font-black text-white flex items-center gap-3"><Newspaper className="text-red-600"/> {editingPostId ? "تعديل منشور" : "نشر تحديث للعمالقة"}</h3>
              <input placeholder="العنوان" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none font-bold text-sm" />
              <textarea placeholder="المحتوى" value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none h-40 text-sm" />
              <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-gray-500">الصور (حتى 30 صورة)</span>
                    <button onClick={() => setNewPost({...newPost, images: []})} className="text-[9px] text-red-500 font-black uppercase underline">إعادة تعيين</button>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <p className="text-[9px] text-gray-600 uppercase font-black">رفع من الجهاز</p>
                       <input type="file" multiple accept="image/*" onChange={handlePostImages} className="w-full text-[10px] text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[9px] file:font-black file:bg-red-600 file:text-white" />
                    </div>
                    <div className="space-y-2">
                       <p className="text-[9px] text-gray-600 uppercase font-black">رابط صورة خارجي</p>
                       <div className="flex gap-2">
                          <input id="post-url-img-admin" placeholder="رابط URL" className="flex-1 bg-white/5 border border-white/10 p-2 rounded-xl text-[10px] text-white" />
                          <button onClick={() => { 
                            const input = document.getElementById('post-url-img-admin') as HTMLInputElement;
                            if(input.value) setNewPost(p => ({...p, images: [...p.images, input.value].slice(0, 30)}));
                            input.value = "";
                          }} className="bg-red-600 p-2 px-4 rounded-xl text-xs text-white shadow-lg">+</button>
                       </div>
                    </div>
                 </div>
                 <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                    {newPost.images.map((img, i) => (
                      <div key={i} className="w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-white/10 relative group">
                        <img src={img} className="w-full h-full object-cover" />
                        <button onClick={() => setNewPost(p => ({...p, images: p.images.filter((_, idx) => idx !== i)}))} className="absolute inset-0 bg-red-600/80 items-center justify-center hidden group-hover:flex"><X size={12}/></button>
                      </div>
                    ))}
                 </div>
              </div>
              <input placeholder={t.sourceUrl} value={newPost.sourceUrl} onChange={e => setNewPost({...newPost, sourceUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-xl text-white outline-none text-xs" />
              <div className="flex gap-3">
                <button onClick={savePost} className="flex-1 bg-red-600 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl shadow-red-600/20 text-white">{editingPostId ? "حفظ التعديلات" : "نشر للعمالقة"}</button>
                {editingPostId && <button onClick={() => { setEditingPostId(null); setNewPost({ title: "", content: "", images: [], sourceUrl: "" }); }} className="bg-white/10 px-6 rounded-2xl font-black text-xs uppercase text-white">إلغاء</button>}
              </div>
           </div>
           <div className="space-y-6">
              <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">إدارة المنشورات السابقة</h3>
              <div className="grid gap-4">
                {posts.map(p => (
                  <div key={p.id} className="bg-white/5 border border-white/10 p-4 rounded-3xl flex items-center justify-between gap-4 group">
                    <div className="flex items-center gap-4 overflow-hidden">
                      {p.images[0] && <img src={p.images[0]} className="w-14 h-14 rounded-xl object-cover border border-white/10" />}
                      <div className="overflow-hidden">
                        <p className="font-black text-white text-sm truncate">{p.title}</p>
                        <p className="text-[9px] text-gray-500 font-black uppercase">{new Date(p.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingPostId(p.id); setNewPost({...p}); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-3 bg-blue-500/10 text-blue-500 rounded-xl hover:bg-blue-500 hover:text-white transition-all"><Edit3 size={16}/></button>
                      <button onClick={() => deleteDoc(doc(db, 'posts', p.id))} className="p-3 bg-red-600/10 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"><Trash2 size={16}/></button>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="space-y-12">
           <div className="bg-white/5 p-6 sm:p-10 rounded-[2.5rem] border border-white/10 space-y-6">
              <h3 className="text-xl font-black uppercase border-b border-white/10 pb-4 text-white">{editingPlanId ? "تعديل باقة" : "إضافة باقة جديدة"}</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <input placeholder="اسم الباقة" value={newPlan.name} onChange={e => setNewPlan({...newPlan, name: e.target.value})} className="bg-black/40 border border-white/10 p-4 rounded-xl text-white text-xs outline-none" />
                <input placeholder="السعر" type="number" value={newPlan.price} onChange={e => setNewPlan({...newPlan, price: Number(e.target.value)})} className="bg-black/40 border border-white/10 p-4 rounded-xl text-white text-xs outline-none" />
                <input placeholder="المدة (رقم)" type="number" value={newPlan.duration} onChange={e => setNewPlan({...newPlan, duration: Number(e.target.value)})} className="bg-black/40 border border-white/10 p-4 rounded-xl text-white text-xs outline-none" />
                <select value={newPlan.unit} onChange={e => setNewPlan({...newPlan, unit: e.target.value as any})} className="bg-black/40 border border-white/10 p-4 rounded-xl text-white text-xs">
                   <option value="minutes">دقائق</option>
                   <option value="hours">ساعات</option>
                   <option value="days">أيام</option>
                   <option value="months">أشهر</option>
                </select>
              </div>
              <input placeholder="رقم واتساب الدفع" value={newPlan.whatsapp} onChange={e => setNewPlan({...newPlan, whatsapp: e.target.value})} className="w-full bg-black/40 border border-white/10 p-4 rounded-xl text-white text-xs outline-none" />
              <div className="flex gap-2">
                <button onClick={savePlan} className="flex-1 bg-red-600 p-4 rounded-xl font-black uppercase text-xs shadow-xl text-white">{editingPlanId ? "حفظ التعديلات" : "حفظ الباقة"}</button>
                {editingPlanId && <button onClick={() => { setEditingPlanId(null); setNewPlan({ name: "", price: 0, whatsapp: "", duration: 30, unit: 'days' }); }} className="bg-white/10 px-6 rounded-xl font-black text-xs uppercase text-white">إلغاء</button>}
              </div>
           </div>
           <div className="space-y-6">
              <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">إدارة الباقات الحالية</h3>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {plans.map(p => (
                  <div key={p.id} className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col justify-between gap-4 group">
                    <div className="overflow-hidden">
                      <p className="font-black text-white text-sm truncate">{p.name}</p>
                      <p className="text-red-500 text-[9px] font-black uppercase">{p.price} {t.le} / {p.duration} {t[p.unit] || p.unit}</p>
                    </div>
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => { setEditingPlanId(p.id); setNewPlan({...p}); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all"><Edit3 size={16}/></button>
                      <button onClick={() => deleteDoc(doc(db, 'subscription_plans', p.id))} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16}/></button>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      )}

      {tab === 'seasons' && (
        <div className="space-y-12">
           <div className="glass-effect p-6 sm:p-10 rounded-[2.5rem] border border-white/10 space-y-6">
              <h3 className="text-xl font-black text-white flex items-center gap-3 border-b border-white/10 pb-4"><Layers className="text-red-600"/> {editingSeasonId ? "تعديل موسم" : "إضافة موسم جديد"}</h3>
              <input placeholder={t.seasonName} value={newSeason.title} onChange={e => setNewSeason({...newSeason, title: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-xs outline-none" />
              <textarea placeholder={t.seasonDesc} value={newSeason.description} onChange={e => setNewSeason({...newSeason, description: e.target.value})} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl h-20 text-white text-xs outline-none" />
              <FileInput label={t.seasonCover} placeholder="رابط الصورة" value={newSeason.thumbnailUrl} onValueChange={(val) => setNewSeason({...newSeason, thumbnailUrl: val})} />
              <select value={newSeason.category} onChange={e => setNewSeason({...newSeason, category: e.target.value as any})} className="w-full bg-black border border-white/10 p-3 rounded-xl text-white text-xs">
                <option value="open">متاح للجميع</option>
                <option value="super">خاص بالنخبة</option>
              </select>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-gray-500 px-2">{t.selectVideos}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 bg-black/40 rounded-xl border border-white/5 scrollbar-hide">
                  {videos.map(v => (
                    <div key={v.id} onClick={() => {
                      const ids = newSeason.videoIds.includes(v.id) ? newSeason.videoIds.filter(id => id !== v.id) : [...newSeason.videoIds, v.id];
                      setNewSeason({...newSeason, videoIds: ids});
                    }} className={\`p-2 rounded-lg text-[9px] font-black cursor-pointer transition-all border \${newSeason.videoIds.includes(v.id) ? 'bg-red-600 border-red-500 text-white' : 'bg-white/5 border-white/10 text-gray-500'}\`}>
                      {v.title}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={saveSeason} className="flex-1 bg-red-600 py-3 rounded-xl font-black uppercase text-[10px] shadow-lg shadow-red-600/20 text-white">{editingSeasonId ? "حفظ التعديلات" : "إضافة موسم"}</button>
                {editingSeasonId && <button onClick={() => { setEditingSeasonId(null); setNewSeason({ title: "", description: "", thumbnailUrl: "", category: 'open', videoIds: [] }); }} className="bg-white/10 px-4 rounded-xl text-[10px] font-black uppercase text-white">إلغاء</button>}
              </div>
           </div>
           <div className="space-y-6">
              <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">إدارة المواسم الحالية</h3>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {seasons.map(s => (
                  <div key={s.id} className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col justify-between gap-4 group">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img src={s.thumbnailUrl || LOGO_URL} className="w-10 h-10 rounded-lg object-cover border border-white/10" />
                      <div className="overflow-hidden">
                        <p className="font-black text-white text-sm truncate">{s.title}</p>
                        <p className="text-red-500 text-[9px] font-black uppercase">{s.videoIds.length} فيديو</p>
                      </div>
                    </div>
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => { setEditingSeasonId(s.id); setNewSeason({...s}); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all"><Edit3 size={16}/></button>
                      <button onClick={() => deleteDoc(doc(db, 'seasons', s.id))} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16}/></button>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      )}
      {tab === 'settings' && (
        <div className="space-y-12">
           <div className="glass-effect p-6 sm:p-10 rounded-[2.5rem] border border-white/10 space-y-6">
              <h3 className="text-xl font-black text-white flex items-center gap-3 border-b border-white/10 pb-4"><Settings className="text-red-600"/> {t.settingsTab}</h3>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-gray-500 px-2">{t.adminNameLabel}</label>
                <input placeholder={t.adminNameLabel} value={newAdminName} onChange={e => setNewAdminName(e.target.value)} className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-xs outline-none" />
              </div>
              <button onClick={saveSettings} className="w-full bg-red-600 py-3 rounded-xl font-black uppercase text-[10px] shadow-lg shadow-red-600/20 text-white">{t.saveSettings}</button>
              
              <div className="pt-6 border-t border-white/10">
                <button onClick={downloadProjectFiles} className="w-full bg-white/5 border border-white/10 py-4 rounded-xl font-black uppercase text-xs flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-white">
                  <Download size={18} className="text-red-600" />
                  {t.downloadProject}
                </button>
              </div>
           </div>
        </div>
      )}

      {tab === 'comments' && (
        <div className="grid gap-4">
          <h2 className="text-xl font-black uppercase text-white mb-4 border-r-4 border-red-600 pr-4">{t.commentsTab}</h2>
          {allComments.length === 0 ? (
            <div className="p-10 text-center opacity-30 font-black text-xs uppercase">لا توجد تعليقات حالياً</div>
          ) : allComments.map(c => (
            <div key={c.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <img src={c.userPhoto} className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <p className="text-white font-bold text-xs">{c.userName}: <span className="font-normal text-gray-300">{c.text}</span></p>
                  <p className="text-[8px] text-red-500 uppercase">في: {c.mediaTitle}</p>
                </div>
              </div>
              <button onClick={() => deleteDoc(doc(db, 'comments', c.id))} className="text-red-500 p-2 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16}/></button>
            </div>
          ))}
        </div>
      )}

      {tab === 'notifs' && (
        <div className="grid gap-4">
          <h2 className="text-xl font-black uppercase text-white mb-4 border-r-4 border-red-600 pr-4">إدارة التنبيهات</h2>
          {notifications.map(n => (
            <div key={n.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex justify-between items-center gap-4">
              <div>
                <p className="text-white font-bold text-sm">{n.title}</p>
                <p className="text-gray-400 text-xs">{n.message}</p>
              </div>
              <button onClick={() => deleteDoc(doc(db, 'notifications', n.id))} className="text-red-500 p-2 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16}/></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SearchView = () => {
  const { t, videos, books, seasons, posts, plans, searchQuery, setSearchQuery, setSelectedMedia, setView, setSelectedSeason } = useContext(AppContext);

  const filteredVideos = videos.filter(v => v.title.toLowerCase().includes(searchQuery.toLowerCase()) || v.description.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredBooks = books.filter(b => b.title.toLowerCase().includes(searchQuery.toLowerCase()) || b.description.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredSeasons = seasons.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredPosts = posts.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.content.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredPlans = plans.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const hasResults = filteredVideos.length > 0 || filteredBooks.length > 0 || filteredSeasons.length > 0 || filteredPosts.length > 0 || filteredPlans.length > 0;

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-32 pt-4 px-2 animate-fade-in">
      <div className="glass-effect p-6 sm:p-10 rounded-[2.5rem] border border-white/10 space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input 
            autoFocus
            placeholder={t.searchPlaceholder} 
            value={searchQuery} 
            onChange={e => setSearchQuery(e.target.value)} 
            className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-2xl text-white text-sm outline-none focus:border-red-600 transition-all"
          />
        </div>
      </div>

      {searchQuery && (
        <div className="space-y-16">
          {!hasResults && (
            <div className="text-center py-20 space-y-4">
              <Search size={60} className="text-gray-700 mx-auto" />
              <p className="text-gray-500 font-black">{t.noResults}</p>
            </div>
          )}

          {filteredSeasons.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">{t.seasons}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredSeasons.map(s => (
                  <div key={s.id} onClick={() => { setSelectedSeason(s); setView('season-view'); }} className="group cursor-pointer space-y-3">
                    <div className="aspect-[3/4] rounded-[2rem] overflow-hidden border border-white/10 relative shadow-2xl transition-all duration-500 group-hover:scale-[1.02] group-hover:border-red-600/50">
                      <img src={s.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                      <div className="absolute bottom-4 right-4 left-4">
                        <p className="text-white font-black text-xs sm:text-sm line-clamp-2 leading-tight">{s.title}</p>
                        <div className="flex items-center gap-2 mt-2">
                           <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full bg-red-600 text-white">{s.videoIds.length} {t.videos}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredVideos.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">{t.freeVideos}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredVideos.map(v => (
                  <div key={v.id} onClick={() => { setSelectedMedia(v); setView('home'); window.scrollTo({top:0, behavior:'smooth'}); }} className="group cursor-pointer space-y-3">
                    <div className="aspect-video rounded-2xl overflow-hidden border border-white/10 relative shadow-2xl transition-all duration-500 group-hover:scale-[1.02] group-hover:border-red-600/50">
                      <img src={v.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60"></div>
                      <div className="absolute bottom-3 right-3 left-3">
                        <p className="text-white font-black text-[10px] sm:text-xs line-clamp-1">{v.title}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredBooks.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">{t.novels}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredBooks.map(b => (
                  <div key={b.id} onClick={() => { setSelectedMedia(b); setView('novels'); window.scrollTo({top:0, behavior:'smooth'}); }} className="group cursor-pointer space-y-3">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 relative shadow-2xl transition-all duration-500 group-hover:scale-[1.02] group-hover:border-red-600/50">
                      <img src={b.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80"></div>
                      <div className="absolute bottom-3 right-3 left-3">
                        <p className="text-white font-black text-[10px] sm:text-xs line-clamp-2 leading-tight">{b.title}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const SeasonView = () => {
  const { t, selectedSeason, videos, setSelectedMedia, setView } = useContext(AppContext);
  if (!selectedSeason) return null;

  const seasonVideos = videos.filter(v => selectedSeason.videoIds.includes(v.id));

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-32 pt-4 px-2 animate-fade-in">
       <div className="relative h-[40vh] sm:h-[60vh] rounded-[3rem] sm:rounded-[5rem] overflow-hidden border-2 border-white/10 shadow-2xl">
          <img src={selectedSeason.thumbnailUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
          <div className="absolute bottom-10 right-10 left-10 space-y-4">
             <div className="flex items-center gap-3">
                <span className="bg-red-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase shadow-lg shadow-red-600/20">{selectedSeason.category === 'super' ? t.elite : t.free}</span>
                <span className="bg-white/10 backdrop-blur-md text-white px-4 py-1 rounded-full text-[10px] font-black uppercase border border-white/10">{seasonVideos.length} {t.videos}</span>
             </div>
             <h1 className="text-4xl sm:text-7xl font-black text-white leading-tight">{selectedSeason.title}</h1>
             <p className="text-gray-300 text-sm sm:text-lg max-w-3xl line-clamp-3 leading-relaxed">{selectedSeason.description}</p>
          </div>
       </div>

       <div className="space-y-10">
          <h3 className="text-2xl font-black uppercase border-r-4 border-red-600 pr-4 text-white">{t.videos}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
             {seasonVideos.map((v, idx) => (
               <div key={v.id} onClick={() => { setSelectedMedia(v); setView('home'); window.scrollTo({top:0, behavior:'smooth'}); }} className="group cursor-pointer space-y-4">
                  <div className="aspect-video rounded-3xl overflow-hidden border border-white/10 relative shadow-2xl transition-all duration-500 group-hover:scale-[1.05] group-hover:border-red-600/50">
                    <img src={v.thumbnailUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60"></div>
                    <div className="absolute top-3 right-3 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white font-black text-xs shadow-lg">{idx + 1}</div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                       <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white shadow-2xl scale-75 group-hover:scale-100 transition-transform">
                          <Play size={24} fill="currentColor" />
                       </div>
                    </div>
                  </div>
                  <p className="text-white font-black text-xs sm:text-sm line-clamp-2 px-2 group-hover:text-red-500 transition-colors">{v.title}</p>
               </div>
             ))}
          </div>
       </div>
    </div>
  );
};

const MediaRow = ({ list, title, setSelectedMedia, t, type = 'video' }: { list: any[], title: string, setSelectedMedia: any, t: any, type?: 'video' | 'book' | 'season' }) => {
  const { setView, setSelectedSeason } = useContext(AppContext);
  if (list.length === 0) return null;
  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in px-1">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="w-1 h-6 sm:h-8 bg-red-600 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
        <h2 className="text-sm sm:text-2xl font-black text-white uppercase tracking-tight">{title}</h2>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {list.map((item) => (
          <div key={item.id} onClick={() => {
            if (type === 'season') {
              setSelectedSeason(item);
              setView('season-view');
            } else {
              setSelectedMedia(item);
            }
          }} className="bg-black/40 backdrop-blur-3xl rounded-lg sm:rounded-2xl border border-white/5 overflow-hidden group cursor-pointer hover:border-red-600/30 transition-all shadow-xl active:scale-95">
            <div className={\`relative overflow-hidden \${type === 'video' ? 'aspect-video' : 'aspect-[3/4]'}\`}>
               <img src={item.thumbnailUrl || LOGO_URL} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-1 sm:p-3">
                  <Play className="text-white group-hover:text-red-500 transition-colors w-3 h-3 sm:w-6 sm:h-6" />
               </div>
               {type === 'season' && (
                 <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-0.5 rounded-full text-[6px] sm:text-[8px] font-black uppercase shadow-lg">
                   {item.videoIds.length} {t.videos}
                 </div>
               )}
            </div>
            <div className="p-1.5 sm:p-3">
               <h3 className="font-black text-white text-[7px] sm:text-xs line-clamp-1 group-hover:text-red-500 transition-colors">{item.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ForumView = () => {
  const { user, t, isAdmin } = useContext(AppContext);
  const [messages, setMessages] = useState<ForumMessage[]>([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<any>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      setIsSubscribed(user.isSubscribed || isAdmin);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (!isSubscribed) return;
    const q = query(collection(db, 'forum_messages'), orderBy('timestamp', 'asc'), limit(100));
    return onSnapshot(q, (s) => setMessages(s.docs.map(d => ({ id: d.id, ...d.data() } as ForumMessage))));
  }, [isSubscribed]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  if (!isSubscribed) {
    return (
      <div className="max-w-4xl mx-auto mt-20 p-10 glass-effect rounded-[3rem] border border-white/10 text-center space-y-6 animate-fade-in">
        <div className="w-24 h-24 bg-red-600/20 rounded-full flex items-center justify-center mx-auto border border-red-600/30">
          <Lock size={40} className="text-red-600" />
        </div>
        <h2 className="text-3xl font-black text-white">{t.forumLocked}</h2>
        <p className="text-gray-400 text-sm leading-relaxed">{t.subscribePrompt}</p>
        <button onClick={() => window.location.href = '#plans'} className="bg-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs shadow-xl shadow-red-600/20 hover:scale-105 transition-all">
          {t.subscribeNow}
        </button>
      </div>
    );
  }

  const sendMessage = async () => {
    if (!text.trim() || !user || isSending) return;
    if (!user.isSubscribed && !isAdmin) { 
      alert("هذا المجلس مخصص للعمالقة المشتركين فقط. يرجى تفعيل اشتراكك للانضمام!"); 
      return; 
    }
    if (user.isMuted) { alert("لقد تم كتمك من قبل الإدارة."); return; }
    
    setIsSending(true);
    try {
      await addDoc(collection(db, 'forum_messages'), {
        userId: user.id, userName: user.name, userPhoto: user.photoUrl,
        text: text, timestamp: Date.now(), isAdmin: isAdmin,
        replyTo: replyTo ? { id: replyTo.id, userName: replyTo.userName, text: replyTo.text } : null
      });
      setText(""); setReplyTo(null);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsSending(false);
    }
  };

  const deleteMsg = async (id: string, authorId: string) => {
    if (isAdmin || authorId === user.id) {
       if (window.confirm("حذف هذه الرسالة؟")) await deleteDoc(doc(db, 'forum_messages', id));
    }
  };

  const editMsg = async (id: string, authorId: string, oldText: string) => {
    if (authorId !== user.id) return;
    const newText = prompt("تعديل الرسالة:", oldText);
    if (newText && newText !== oldText) {
       await updateDoc(doc(db, 'forum_messages', id), { text: newText });
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[65vh] sm:h-[70vh] flex flex-col bg-black/40 backdrop-blur-3xl rounded-[2rem] sm:rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl animate-fade-in">
      <div className="p-4 sm:p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
         <h2 className="text-lg sm:text-2xl font-black text-white flex items-center gap-2 sm:gap-3"><MessageSquare className="text-red-600"/> {t.forum}</h2>
         {replyTo && (
           <div className="bg-red-600/10 border border-red-600/20 px-2 py-1 rounded-lg flex items-center gap-2 animate-fade-in">
              <span className="text-[8px] sm:text-[10px] text-red-500 font-black uppercase truncate max-w-[80px]">{t.replyTo}: {replyTo.userName}</span>
              <button onClick={() => setReplyTo(null)} className="text-white"><X size={10}/></button>
           </div>
         )}
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 sm:space-y-6 scrollbar-hide">
         {messages.length === 0 ? (
           <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-4">
              <MessageCircle size={40} className="animate-pulse" />
              <p className="font-black uppercase text-[10px] tracking-widest">{t.noMessages}</p>
           </div>
         ) : messages.map((m) => (
           <div key={m.id} className={\`flex gap-2 sm:gap-4 \${m.userId === user?.id ? 'flex-row-reverse' : ''} animate-fade-in\`}>
              <img src={m.userPhoto} className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover border border-white/10 shrink-0" />
              <div className={\`max-w-[85%] sm:max-w-[70%] space-y-1 sm:space-y-2 \${m.userId === user?.id ? 'items-end' : ''}\`}>
                 <div className={\`flex items-center gap-2 \${m.userId === user?.id ? 'flex-row-reverse' : ''}\`}>
                    <span className="text-[8px] sm:text-[10px] font-black text-gray-500 uppercase">{m.userName}</span>
                    {m.isAdmin && <ShieldCheck size={10} className="text-red-600" />}
                 </div>
                 {m.replyTo && (
                    <div className="bg-white/5 border-r-2 border-red-600 p-2 rounded-lg text-[9px] text-gray-500 italic">
                       <span className="font-black text-red-500 block mb-1">{m.replyTo.userName}</span>
                       <p className="line-clamp-1">{m.replyTo.text}</p>
                    </div>
                 )}
                 <div className="relative group">
                   <div onClick={() => setReplyTo(m)} className={\`p-3 sm:p-4 rounded-2xl cursor-pointer hover:scale-[1.01] transition-all \${m.userId === user?.id ? 'bg-red-600 text-white rounded-tr-none shadow-lg' : 'bg-white/5 text-gray-300 rounded-tl-none border border-white/10 shadow-lg'}\`}>
                      <p className="text-xs sm:text-sm font-medium leading-relaxed break-words">{m.text}</p>
                      <p className="text-[7px] opacity-40 mt-1 font-black uppercase">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                   </div>
                   <div className={\`absolute top-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-all \${m.userId === user?.id ? '-right-12' : '-left-12'}\`}>
                      {(isAdmin || m.userId === user?.id) && (
                        <button onClick={() => deleteMsg(m.id, m.userId)} className="p-1.5 bg-red-600/20 text-red-500 rounded-lg"><Trash2 size={12}/></button>
                      )}
                      {m.userId === user?.id && (
                        <button onClick={() => editMsg(m.id, m.userId, m.text || '')} className="p-1.5 bg-blue-600/20 text-blue-500 rounded-lg"><Edit3 size={12}/></button>
                      )}
                      <button onClick={() => setReplyTo(m)} className="p-1.5 bg-green-600/20 text-green-500 rounded-lg"><Reply size={12}/></button>
                   </div>
                 </div>
              </div>
           </div>
         ))}
      </div>
      <div className="p-3 sm:p-6 bg-black/40 border-t border-white/5">
         <div className="flex gap-2 items-center bg-white/5 p-1.5 sm:p-2 rounded-xl border border-white/10 focus-within:border-red-600 transition-colors">
            <input value={text} onChange={(e) => setText(e.target.value)} disabled={isSending} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder={t.forumPlaceholder} className="flex-1 bg-transparent border-none outline-none p-1.5 sm:p-3 text-xs sm:text-sm text-white disabled:opacity-50" />
            <button onClick={sendMessage} disabled={isSending} className="bg-red-600 p-2 sm:p-3 rounded-lg hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:scale-100">
               {isSending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send size={16} className="text-white" />}
            </button>
         </div>
      </div>
    </div>
  );
};

const PostView = ({ post, onBack, t }: { post: Post, onBack: () => void, t: any }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12 animate-fade-in pb-40 px-1">
       <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-white transition-all uppercase font-black text-[10px] sm:text-xs"><ChevronLeft size={14}/> {t.back}</button>
       <div className="space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-white/5 pb-6 sm:pb-8 gap-4 sm:gap-6">
             <div className="space-y-2 sm:space-y-3 flex-1">
                <h1 className="text-2xl sm:text-6xl font-black text-white logo-text-glow leading-tight break-words">{post.title}</h1>
                <p className="text-red-500 font-black text-[8px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.3em]">{post.adminName} @ {new Date(post.timestamp).toLocaleString()}</p>
             </div>
             {post.sourceUrl && (
               <button onClick={() => window.open(post.sourceUrl, '_blank')} className="bg-red-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 text-[10px] font-black uppercase shadow-xl active:scale-95">
                  <ExternalLink size={14}/> {t.viewFromSource}
               </button>
             )}
          </div>
          <div className="grid gap-6 sm:gap-10">
             <p className="text-sm sm:text-xl text-gray-300 leading-relaxed text-justify break-words whitespace-pre-wrap">{post.content}</p>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {post.images && post.images.map((img, i) => (
                   <div key={i} className="rounded-2xl sm:rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl bg-black/20">
                      <img src={img} className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000" loading="lazy" />
                   </div>
                ))}
             </div>
          </div>
       </div>
    </div>
  );
};

const ExtensiveContent = ({ title, content }: { title: string, content: string }) => {
  return (
    <div className="max-w-6xl mx-auto pt-12 space-y-12 animate-fade-in px-4 pb-20">
       <div className="space-y-4 text-center">
          <h2 className="text-3xl sm:text-8xl font-black text-white logo-text-glow uppercase tracking-tighter leading-tight">{title}</h2>
          <div className="w-20 sm:w-40 h-1.5 sm:h-2 bg-red-600 mx-auto rounded-full"></div>
       </div>
       <div className="bg-black/40 backdrop-blur-3xl p-6 sm:p-20 rounded-[2rem] sm:rounded-[5rem] border border-white/5 shadow-2xl leading-loose text-xs sm:text-xl text-gray-400 space-y-8 text-justify">
          {content.split('\\n\\n').map((para, i) => <p key={i}>{para}</p>)}
       </div>
    </div>
  );
};

const SideMenu = () => {
  const { isMenuOpen, setIsMenuOpen, t, setView, user, isAdmin, isLogged, setIsLogged, setShowLogin, remainingMs } = useContext(AppContext);
  if (!isMenuOpen) return null;
  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return \`\${d}\${t.days} \${h}:\${m}:\${sec}\`;
  };

  return (
    <div className="fixed inset-0 z-[600] flex justify-start animate-fade-in">
       <div className="fixed inset-0 bg-black/90 backdrop-blur-md" onClick={() => setIsMenuOpen(false)}></div>
       <div className="relative w-[80vw] sm:w-96 h-full bg-[#050505] border-l border-white/10 shadow-2xl p-6 sm:p-10 flex flex-col animate-slide-in-right">
          <div className="flex justify-between items-center mb-10 sm:mb-16">
             <div className="flex items-center gap-3">
               <img src={LOGO_URL} className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl border-2 border-red-600 shadow-2xl fire-glow" />
               <span className="font-black text-sm sm:text-lg tracking-tighter logo-text-glow uppercase">A4Giant</span>
             </div>
             <button onClick={() => setIsMenuOpen(false)} className="text-gray-500 hover:text-white transition-all"><X size={28}/></button>
          </div>
          <div className="space-y-3 sm:space-y-8 flex-1 overflow-y-auto scrollbar-hide">
             {isLogged && user?.isSubscribed && (
               <div className="bg-red-600/10 border border-red-600/20 p-4 rounded-2xl mb-4 text-center space-y-2">
                  <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">{t.timeLeft}</p>
                  <p className="text-xl font-black text-white font-mono">
                    {remainingMs > 0 ? formatTime(remainingMs) : "انتهى الاشتراك - يرجى التجديد"}
                  </p>
               </div>
             )}
             {isLogged && !user?.isSubscribed && (
               <div className="bg-white/5 border border-white/10 p-4 rounded-2xl mb-4 text-center">
                  <p className="text-[10px] font-black text-gray-500 uppercase">{t.subscribePrompt}</p>
                  <button onClick={() => { setView('super-giant'); setIsMenuOpen(false); }} className="mt-2 text-red-500 font-black text-xs uppercase underline">{t.subscribeNow}</button>
               </div>
             )}
             {[
               {id: 'home', icon: Home, label: t.home},
               {id: 'posts-list', icon: Newspaper, label: t.postsTitle},
               {id: 'profile', icon: Settings, label: t.yourAccount},
               {id: 'super-giant', icon: Flame, label: t.premium},
               {id: 'novels', icon: BookOpen, label: t.novels},
               {id: 'forum', icon: MessageSquare, label: t.forum},
               {id: 'notifications', icon: Bell, label: t.notifications},
               {id: 'about-us', icon: Info, label: t.aboutUs},
               {id: 'contact-us', icon: PhoneCall, label: t.contactUs},
               {id: 'terms-conditions', icon: ShieldAlert, label: t.terms},
               {id: 'privacy-policy', icon: ShieldCheck, label: t.privacyPolicy},
             ].map(m => (
               <button key={m.id} onClick={() => { setView(m.id as any); setIsMenuOpen(false); }} className="w-full py-3 sm:py-5 px-4 sm:px-8 rounded-xl bg-white/5 flex items-center justify-between group hover:bg-red-600/10 transition-all border border-transparent hover:border-red-600/20">
                  <span className="font-black text-xs sm:text-xl text-white group-hover:text-red-500">{m.label}</span>
                  <m.icon className="text-gray-600 group-hover:text-red-500" size={18} />
               </button>
             ))}
             {!isLogged && (
               <button onClick={() => { setShowLogin(true); setIsMenuOpen(false); }} className="w-full py-4 sm:py-6 px-4 sm:px-8 rounded-xl bg-red-600 flex items-center justify-between group hover:scale-[1.02] transition-all shadow-xl">
                  <span className="font-black text-xs sm:text-xl text-white uppercase">{t.joinUs}</span>
                  <UserPlus className="text-white" size={18} />
               </button>
             )}
          </div>
          {isLogged && (
            <div className="mt-auto pt-6 border-t border-white/5 space-y-4">
               <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 shadow-lg">
                  <img src={user?.photoUrl} className="w-10 h-10 sm:w-14 rounded-xl border-2 border-red-600 object-cover" />
                  <div className="flex-1 overflow-hidden text-right">
                    <p className="font-black text-white text-[10px] sm:text-lg truncate">{user?.name}</p>
                    <p className="text-[7px] sm:text-[10px] font-black text-red-600 uppercase mt-0.5">{isAdmin ? t.adminRank : t.userRank}</p>
                  </div>
               </div>
               <button onClick={() => { setIsLogged(false); localStorage.setItem('giant_logged', 'false'); setIsMenuOpen(false); }} className="w-full py-3 text-red-500 font-black uppercase text-[8px] sm:text-[10px] flex items-center justify-center gap-2 hover:bg-red-600/10 rounded-xl transition-all">
                  <LogOut size={16}/> {t.logout}
               </button>
            </div>
          )}
       </div>
    </div>
  );
};

const JoinPortal = ({ onClose }: { onClose: () => void }) => {
  const { t, user, plans, setIsLogged, loginWithLinkKey } = useContext(AppContext);
  const [name, setName] = useState(user?.name || "");
  const [photo, setPhoto] = useState(user?.photoUrl || LOGO_URL);
  const [planType, setPlanType] = useState("");
  const [inputKey, setInputKey] = useState("");
  const [showKeyLogin, setShowKeyLogin] = useState(false);

  const handleLogin = async () => {
    if (!name.trim()) {
      alert(t.dir === 'rtl' ? "يرجى إدخال اسمك أولاً!" : "Please enter your name first!");
      return;
    }
    if (!user?.id) return;
    
    try {
      await updateDoc(doc(db, 'users', user.id), { name, photoUrl: photo });
    } catch (e) {
      console.error("Error updating user:", e);
    }
    
    setIsLogged(true);
    localStorage.setItem('giant_logged', 'true');
    onClose();
  };

  const handleKeyLogin = async () => {
    if (!inputKey.trim()) return;
    const success = await loginWithLinkKey(inputKey.trim());
    if (success) {
      onClose();
    } else {
      alert(t.dir === 'rtl' ? "مفتاح الربط غير صحيح!" : "Invalid Link Key!");
    }
  };

  const handleRequest = async () => {
    if (!name.trim()) {
      alert(t.dir === 'rtl' ? "يرجى إدخال اسمك أولاً!" : "Please enter your name first!");
      return;
    }
    if (!planType || !user?.id) return;
    
    const plan = plans.find((p: any) => p.name === planType);
    if (!plan) return;

    let ip = "غير معروف";
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      ip = data.ip;
    } catch (e) {}

    const message = \`طلب اشتراك جديد في عالم العمالقة:
اسم العملاق: \${name}
ID العملاق: \${user.id}
IP الجهاز: \${ip}
الباقة المطلوبة: \${plan.name}
السعر: \${plan.price} \${t.le}\`;

    const whatsappUrl = \`https://wa.me/\${plan.whatsapp.replace('+', '')}?text=\${encodeURIComponent(message)}\`;

    try {
      await updateDoc(doc(db, 'users', user.id), { name, photoUrl: photo });
      await addDoc(collection(db, 'subscription_requests'), {
        userId: user.id,
        userName: name,
        planType: planType,
        ip: ip,
        timestamp: Date.now()
      });
    } catch (e) {
      console.error("Error in handleRequest:", e);
    }
    
    window.open(whatsappUrl, '_blank');
    alert("تم توجيهك للواتساب لتأكيد الاشتراك مع الإدارة!");
    setIsLogged(true);
    localStorage.setItem('giant_logged', 'true');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/95 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 p-8 sm:p-12 rounded-[3rem] shadow-2xl space-y-8 animate-scale-in overflow-y-auto max-h-[90vh] scrollbar-hide">
        <button onClick={onClose} className="absolute top-6 left-6 text-gray-500 hover:text-white"><X size={24}/></button>
        <div className="text-center space-y-4">
           <img src={LOGO_URL} className="w-20 h-20 mx-auto rounded-2xl border-2 border-red-600 fire-glow" />
           <h2 className="text-3xl font-black text-white logo-text-glow uppercase">{t.loginTitle}</h2>
        </div>
        <div className="space-y-6">
           <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
              <button onClick={() => setShowKeyLogin(false)} className={\`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all \${!showKeyLogin ? 'bg-red-600 text-white' : 'text-gray-500'}\`}>{t.joinUs}</button>
              <button onClick={() => setShowKeyLogin(true)} className={\`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all \${showKeyLogin ? 'bg-red-600 text-white' : 'text-gray-500'}\`}>{t.keyLogin}</button>
           </div>

           {!showKeyLogin ? (
             <>
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase px-2">{t.yourName}</label>
                  <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-red-600 transition-all font-bold" />
               </div>
               <FileInput label={t.uploadImg} value={photo} onValueChange={setPhoto} placeholder="URL" />
               
               <div className="space-y-4 pt-4">
                  <div className="flex items-center gap-2 text-red-600">
                     <ShieldAlert size={16}/>
                     <span className="text-[10px] font-black uppercase tracking-widest">{t.subscribeNow}</span>
                  </div>
                  <div className="grid gap-2">
                     {plans.map((p: any) => (
                        <button key={p.id} onClick={() => setPlanType(p.name)} className={\`p-4 rounded-xl border flex justify-between items-center transition-all \${planType === p.name ? 'bg-red-600 border-red-500 text-white' : 'bg-white/5 border-white/10 text-gray-400'}\`}>
                           <span className="font-black text-xs">{p.name}</span>
                           <span className="text-[10px] font-bold opacity-60">{p.price} {t.le}</span>
                        </button>
                     ))}
                  </div>
               </div>

               <div className="flex flex-col gap-3 pt-6">
                  <button onClick={planType ? handleRequest : handleLogin} className="w-full bg-red-600 py-5 rounded-[2rem] font-black text-white uppercase tracking-widest shadow-2xl shadow-red-600/20 active:scale-95 transition-all">
                     {planType ? t.subscribeNow : t.enterWorld}
                  </button>
               </div>
             </>
           ) : (
             <div className="space-y-6 py-4">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-gray-500 uppercase px-2">{t.linkKey}</label>
                   <input value={inputKey} onChange={e => setInputKey(e.target.value)} placeholder={t.enterKey} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-red-600 transition-all font-bold text-center tracking-widest" />
                </div>
                <button onClick={handleKeyLogin} className="w-full bg-red-600 py-5 rounded-[2rem] font-black text-white uppercase tracking-widest shadow-2xl shadow-red-600/20 active:scale-95 transition-all">
                   {t.loginWithKey}
                </button>
             </div>
           )}

           <div className="flex flex-col gap-3">
              <button onClick={() => window.open('https://wa.me/', '_blank')} className="w-full py-4 text-gray-500 font-black text-[10px] uppercase flex items-center justify-center gap-2 hover:text-white transition-all">
                 <PhoneCall size={14}/> {t.contactUs}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

const CommentsSection = ({ mediaId, mediaTitle }: { mediaId: string, mediaTitle: string }) => {
  const { t, user, isAdmin } = useContext(AppContext);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'comments'), where('mediaId', '==', mediaId));
    return onSnapshot(q, (s) => {
      const fetched = s.docs.map(d => ({ id: d.id, ...d.data() } as Comment));
      setComments(fetched.sort((a, b) => b.timestamp - a.timestamp));
    });
  }, [mediaId]);

  const addComment = async () => {
    if (!text.trim() || !user || isSending) return;
    setIsSending(true);
    try {
      await addDoc(collection(db, 'comments'), {
        mediaId, mediaTitle, userId: user.id, userName: user.name, userPhoto: user.photoUrl,
        text, timestamp: Date.now()
      });
      setText("");
    } catch (error) {
      console.error("Error adding comment:", error);
      alert("حدث خطأ أثناء إضافة التعليق.");
    } finally {
      setIsSending(false);
    }
  };

  const deleteComment = async (id: string) => {
    if (window.confirm("حذف التعليق؟")) await deleteDoc(doc(db, 'comments', id));
  };

  const replyComment = async (id: string) => {
    const r = prompt("اكتب الرد:");
    if (r) await updateDoc(doc(db, 'comments', id), { replyText: r });
  };

  return (
    <div className="space-y-10 sm:space-y-16 animate-fade-in">
       <div className="flex items-center gap-4">
          <div className="w-1.5 h-10 bg-red-600 rounded-full"></div>
          <h3 className="text-xl sm:text-4xl font-black text-white uppercase">{t.comments}</h3>
       </div>
       <div className="bg-white/[0.02] p-4 sm:p-12 rounded-[2rem] sm:rounded-[4rem] border border-white/5 space-y-8">
          {!user ? (
            <div className="p-4 bg-red-600/10 border border-red-600/20 rounded-2xl text-center">
               <p className="text-red-500 font-black uppercase text-[10px]">{t.loginPrompt}</p>
            </div>
          ) : (
            <div className="flex gap-4 items-center bg-black/40 p-2 sm:p-4 rounded-2xl border border-white/10 focus-within:border-red-600 transition-all">
               <input value={text} onChange={e => setText(e.target.value)} disabled={isSending} placeholder={t.writeComment} className="flex-1 bg-transparent border-none outline-none text-xs sm:text-lg text-white disabled:opacity-50" />
               <button onClick={addComment} disabled={isSending} className="bg-red-600 p-2 sm:p-4 rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:scale-100">
                  {isSending ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Send size={18} className="text-white"/>}
               </button>
            </div>
          )}
          <div className="space-y-6 sm:space-y-10">
             {comments.length === 0 ? (
                <p className="text-center text-gray-600 font-black uppercase text-[10px]">كن أول من يعلق كعملاق</p>
             ) : comments.map(c => (
                <div key={c.id} className="space-y-4 group animate-fade-in border-r border-white/5 pr-4">
                   <div className="flex justify-between items-start">
                      <div className="flex gap-4 items-center">
                         <img src={c.userPhoto} className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl border border-white/10 object-cover" />
                         <div>
                            <h4 className="font-black text-white text-xs sm:text-xl">{c.userName}</h4>
                            <p className="text-[7px] sm:text-[10px] text-gray-600 font-black uppercase">{new Date(c.timestamp).toLocaleDateString()}</p>
                         </div>
                      </div>
                      {(isAdmin || c.userId === user?.id) && (
                        <div className="flex gap-2">
                           {isAdmin && <button onClick={() => replyComment(c.id)} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg"><Reply size={16}/></button>}
                           <button onClick={() => deleteComment(c.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 size={16}/></button>
                        </div>
                      )}
                   </div>
                   <p className="text-gray-300 text-xs sm:text-lg leading-relaxed">{c.text}</p>
                   {c.replyText && (
                      <div className="bg-red-600/5 border-r-4 border-red-600 p-4 sm:p-8 rounded-2xl mr-4 sm:mr-12 space-y-2">
                         <p className="text-[8px] sm:text-xs font-black text-red-600 uppercase flex items-center gap-2"><ShieldCheck size={12}/> {t.adminRank}</p>
                         <p className="text-white text-xs sm:text-lg italic">"{c.replyText}"</p>
                      </div>
                   )}
                </div>
             ))}
          </div>
       </div>
    </div>
  );
};

const SelectedMedia = () => {
  const { t, selectedMedia, setSelectedMedia, user, isAdmin, setView } = useContext(AppContext);
  if (!selectedMedia) return null;

  return (
    <div className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-3xl overflow-y-auto animate-fade-in scrollbar-hide">
      <div className="max-w-7xl mx-auto min-h-screen p-3 sm:p-20 relative">
        <button onClick={() => setSelectedMedia(null)} className="fixed top-4 left-4 sm:top-16 sm:left-16 bg-black/60 p-2.5 sm:p-6 rounded-full border border-white/10 text-white z-[1010] hover:bg-red-600 transition-all shadow-2xl active:scale-90"><X size={20}/></button>
        <div className="space-y-8 sm:space-y-16">
           {selectedMedia.category === 'super' && !user?.isSubscribed && !isAdmin ? (
             <div className="w-full h-[60vh] flex flex-col items-center justify-center bg-black/60 backdrop-blur-3xl rounded-[4rem] border-2 border-dashed border-red-600/30 space-y-6 p-10 text-center">
                <Lock size={80} className="text-red-600 animate-bounce" />
                <h2 className="text-3xl sm:text-5xl font-black text-white uppercase">{t.loginPrompt}</h2>
                <p className="text-gray-400 max-w-md">{t.subscribePrompt}</p>
                <button onClick={() => { setSelectedMedia(null); setView('super-giant'); }} className="bg-red-600 px-10 py-4 rounded-2xl font-black text-white uppercase shadow-2xl shadow-red-600/40 hover:scale-105 transition-all">
                   {t.subscribeNow}
                </button>
             </div>
           ) : (
             <div className="w-full h-[45vh] sm:h-[80vh] rounded-2xl sm:rounded-[4rem] overflow-hidden border-2 border-red-600/30 shadow-[0_0_50px_rgba(239,68,68,0.2)] bg-black relative group mt-10 sm:mt-0">
                { (selectedMedia.videoUrl || selectedMedia.bookUrl)?.startsWith('data:video') || (selectedMedia.videoUrl || selectedMedia.bookUrl)?.match(/\\.(mp4|webm|ogg)$/i) ? (
                    <video src={selectedMedia.videoUrl || selectedMedia.bookUrl} controls className="w-full h-full object-contain" />
                ) : (
                    <iframe src={formatEmbedUrl(selectedMedia.videoUrl || selectedMedia.bookUrl)} className="w-full h-full border-none" allowFullScreen loading="lazy" title={selectedMedia.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"></iframe>
                )}
             </div>
           )}
           <div className="bg-white/[0.02] backdrop-blur-3xl p-5 sm:p-16 rounded-[1.5rem] sm:rounded-[5rem] border border-white/5 space-y-6 sm:space-y-10 shadow-2xl">
              <div className="flex flex-col lg:flex-row justify-between items-start gap-4 sm:gap-8">
                 <div className="space-y-2 sm:space-y-3 flex-1 text-right">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                       <h2 className="text-xl sm:text-7xl font-black text-white logo-text-glow leading-tight break-words">{selectedMedia.title}</h2>
                       <span className="bg-red-600/10 border border-red-600 text-red-600 px-2 py-0.5 rounded-full text-[7px] sm:text-xs font-black uppercase tracking-[0.1em] shadow-lg shrink-0">{selectedMedia.category === 'super' ? t.elite : t.free}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-4">
                       {selectedMedia.allowDownload && (
                         <button onClick={() => window.open(selectedMedia.videoUrl || selectedMedia.bookUrl, '_blank')} className="bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] border border-white/10 transition-all flex items-center justify-center gap-2">
                           <Download size={16} /> {t.download}
                         </button>
                       )}
                       <button onClick={() => {
                         navigator.clipboard.writeText(window.location.href);
                         alert(t.keyCopied);
                       }} className="bg-red-600 text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] shadow-lg shadow-red-600/20 hover:scale-105 transition-all flex items-center justify-center gap-2">
                         <Share2 size={16} /> {t.share}
                       </button>
                       {selectedMedia.sourceUrl && (
                         <button onClick={() => window.open(selectedMedia.sourceUrl, '_blank')} className="bg-white/5 text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] border border-white/10 transition-all flex items-center justify-center gap-2">
                            <ExternalLink size={16}/> {t.viewFromSource}
                         </button>
                       )}
                    </div>
                 </div>
              </div>
              <div className="space-y-4 sm:space-y-6 text-right">
                 <p className="text-gray-300 leading-relaxed text-[11px] sm:text-2xl font-medium max-w-6xl break-words text-justify">{selectedMedia.description}</p>
              </div>
           </div>
           <CommentsSection mediaId={selectedMedia.id} mediaTitle={selectedMedia.title} />
        </div>
      </div>
    </div>
  );
};

const AppContent = () => {
  const context = useContext(AppContext);
  const { t, currentView, loading, selectedMedia, setSelectedMedia, user, isAdmin, setView, videos, books, plans, notifications, isLogged, setShowLogin, showLogin, language, setLanguage, posts, isMenuOpen, setIsMenuOpen, remainingMs, cookieAccepted, setCookieAccepted, seasons } = context;
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-black">
       <div className="relative">
          <img src={LOGO_URL} className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-red-600 animate-pulse fire-glow" />
          <div className="absolute inset-0 border-8 border-transparent border-t-red-600 rounded-full animate-spin"></div>
       </div>
       <h1 className="mt-8 text-2xl sm:text-4xl font-black text-red-600 uppercase tracking-widest logo-text-glow animate-bounce">Anime4Giant</h1>
    </div>
  );

  return (
    <div className="min-h-screen selection:bg-red-600 no-select pb-32 overflow-x-hidden bg-[#050505]" dir={t.dir}>
      <header className="fixed top-0 left-0 right-0 z-[400] px-3 sm:px-12 py-3 flex items-center justify-between bg-black/70 backdrop-blur-3xl border-b border-white/5">
        <div className="flex items-center gap-2 sm:gap-3">
           <img src={user?.photoUrl || LOGO_URL} className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-white/10 cursor-pointer" onClick={() => setIsMenuOpen(true)} />
           <button onClick={() => setView('profile')} className={\`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center \${currentView === 'profile' ? 'text-red-600 bg-red-600/10' : 'bg-white/5 text-gray-400'}\`}>
              <UserCircle size={20} />
           </button>
           <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} className="bg-white/5 w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-[8px] font-black text-gray-400">AR/EN</button>
           {isAdmin && <button onClick={() => setView('admin')} className={\`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center \${currentView === 'admin' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}\`}><Settings size={16}/></button>}
           {!isLogged && (
             <button onClick={() => setShowLogin(true)} className="bg-red-600 px-3 py-1.5 rounded-lg flex items-center gap-1 font-black text-[8px] sm:text-xs uppercase hover:scale-105 active:scale-95 transition-all shadow-xl shadow-red-600/30 text-white">
                <UserPlus size={12}/> <span className="hidden xs:inline">{t.joinUs}</span>
             </button>
           )}
           <button onClick={() => setView('notifications')} className={\`bg-white/5 w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center \${currentView === 'notifications' ? 'text-red-600' : 'text-gray-400'}\`}>
              <Bell size={16} />
           </button>
           <button onClick={() => setView('search')} className={\`bg-white/5 w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center \${currentView === 'search' ? 'text-red-600' : 'text-gray-400'}\`}>
              <Search size={16} />
           </button>
        </div>
        <div className="flex-1 flex justify-center px-1">
           <h1 className="text-sm sm:text-4xl font-black logo-text-glow uppercase tracking-tighter text-white truncate max-w-[100px] sm:max-w-none">{t.siteName}</h1>
        </div>
        <div className="flex items-center">
           <img src={LOGO_URL} className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg border-2 border-red-600 shadow-2xl fire-glow" />
        </div>
      </header>

      <SideMenu />

      <main className="pt-20 sm:pt-24 px-3 sm:px-8 max-w-screen-2xl mx-auto space-y-10 sm:space-y-16">
        {currentView === 'home' && (
          <div className="space-y-10 animate-fade-in">
            {selectedMedia ? (
              <SelectedMedia />
            ) : (
              <>
                {posts.length > 0 && (
                  <div className="relative h-56 sm:h-[32rem] rounded-2xl sm:rounded-[4rem] overflow-hidden shadow-2xl border border-white/5 cursor-pointer active:scale-[0.98] transition-all" onClick={() => { setSelectedPost(posts[0]); setView('post-view'); }}>
                    <img src={posts[0].images[0] || LOGO_URL} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent flex flex-col justify-end p-4 sm:p-12">
                        <span className="bg-red-600 w-fit px-2 py-0.5 rounded-full text-[7px] sm:text-[10px] font-black uppercase mb-1 sm:mb-4 tracking-widest text-white shadow-lg">أحدث حصريات العمالقة</span>
                        <h2 className="text-base sm:text-6xl font-black text-white logo-text-glow leading-tight line-clamp-2">{posts[0].title}</h2>
                    </div>
                  </div>
                )}
                <div className="space-y-12 sm:space-y-24">
                  <MediaRow list={seasons} title={t.seasons} setSelectedMedia={setSelectedMedia} t={t} type="season" />
                  <MediaRow list={videos.filter(v => v.category === 'super' && !seasons.some(s => s.videoIds.includes(v.id)))} title={t.superGiant} setSelectedMedia={setSelectedMedia} t={t} />
                  <MediaRow list={videos.filter(v => v.category === 'open' && !seasons.some(s => s.videoIds.includes(v.id)))} title={t.freeVideos} setSelectedMedia={setSelectedMedia} t={t} />
                </div>
              </>
            )}
          </div>
        )}

        {currentView === 'post-view' && selectedPost && (
           <PostView post={selectedPost} onBack={() => setView('home')} t={t} />
        )}

        {currentView === 'posts-list' && (
           <div className="max-w-5xl mx-auto space-y-10 sm:space-y-16 animate-fade-in pb-20">
              <div className="flex items-center gap-3 sm:gap-6 px-1">
                 <div className="w-1.5 sm:w-4 h-10 sm:h-20 bg-red-600 rounded-full"></div>
                 <h2 className="text-xl sm:text-7xl font-black text-white uppercase tracking-tighter logo-text-glow leading-none">{t.postsTitle}</h2>
              </div>
              <div className="grid gap-6 sm:gap-16">
                 {posts.length === 0 ? (
                    <div className="py-20 text-center text-gray-600 font-black uppercase text-xs">لا توجد منشورات للعمالقة بعد</div>
                 ) : posts.map(p => (
                   <div key={p.id} onClick={() => { setSelectedPost(p); setView('post-view'); }} className="bg-black/40 border border-white/5 rounded-2xl sm:rounded-[4rem] overflow-hidden shadow-2xl active:scale-[0.98] transition-all">
                      {p.images && p.images[0] && <img src={p.images[0]} className="w-full h-40 sm:h-96 object-cover" />}
                      <div className="p-4 sm:p-12 space-y-2 sm:space-y-6">
                         <div className="flex justify-between items-center text-[7px] sm:text-xs text-gray-500 font-black uppercase">
                            <span><Calendar size={10} className="inline mr-1 text-red-600"/> {new Date(p.timestamp).toLocaleDateString()}</span>
                            <span className="bg-red-600/10 text-red-600 px-2 py-0.5 rounded-full">{p.adminName}</span>
                         </div>
                         <h3 className="text-base sm:text-4xl font-black text-white leading-tight line-clamp-2">{p.title}</h3>
                         <p className="text-gray-400 text-[10px] sm:text-xl line-clamp-3 text-justify">{p.content}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        )}

        {currentView === 'novels' && (
           <div className="space-y-12 sm:space-y-24 animate-fade-in">
              {selectedMedia ? (
                <SelectedMedia />
              ) : (
                <>
                  <MediaRow list={books.filter(b => b.category === 'super')} title={t.superNovels} setSelectedMedia={setSelectedMedia} t={t} type="book" />
                  <MediaRow list={books.filter(b => b.category === 'open')} title={t.freeNovels} setSelectedMedia={setSelectedMedia} t={t} type="book" />
                </>
              )}
           </div>
        )}

        {currentView === 'search' && <SearchView />}
        {currentView === 'season-view' && <SeasonView />}
        {currentView === 'forum' && <ForumView />}

        {currentView === 'profile' && <YourAccount />}

        {currentView === 'super-giant' && (
          <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-20 px-2">
             <div className="text-center space-y-4">
                <h2 className="text-2xl sm:text-5xl font-black text-white logo-text-glow">{t.premium}</h2>
                <p className="text-gray-500 text-[10px] sm:text-sm font-black uppercase tracking-widest">{t.subscribePrompt}</p>
             </div>
             <div className="grid gap-4">
                {plans.map(p => (
                  <button key={p.id} onClick={() => setShowLogin(true)} className="flex justify-between items-center p-4 sm:p-8 bg-white/5 border border-white/10 rounded-2xl sm:rounded-[3rem] hover:border-red-600/50 transition-all text-right shadow-2xl">
                     <div>
                        <h4 className="font-black text-base sm:text-3xl text-white">{p.name}</h4>
                        <p className="text-[8px] sm:text-xs text-gray-500 font-black uppercase mt-1">{p.duration} {t[p.unit] || p.unit}</p>
                     </div>
                     <div className="text-left">
                        <p className="text-xl sm:text-4xl font-black text-red-600">{p.price} <span className="text-[10px] uppercase">{t.le}</span></p>
                     </div>
                  </button>
                ))}
             </div>
          </div>
        )}

        {currentView === 'forum' && <ForumView />}
        {currentView === 'admin' && <AdminPanel />}
        {currentView === 'about-us' && <ExtensiveContent title={t.aboutUs} content={t.dir === 'rtl' ? "نحن منصة عملاق4الانيمي، نسعى لتوفير أفضل تجربة لمشاهدة الانيمي وقراءة الروايات الحصرية. فريقنا يعمل بجد لتوفير محتوى عالي الجودة يليق بجمهورنا العربي." : "We are Anime4Giant, dedicated to providing the best experience for watching anime and reading exclusive novels. Our team works hard to provide high-quality content for our audience."} />}
        {currentView === 'contact-us' && <ExtensiveContent title={t.contactUs} content={t.dir === 'rtl' ? "يمكنكم التواصل معنا عبر الواتساب أو البريد الإلكتروني لأي استفسارات أو دعم فني. نحن هنا لخدمتكم على مدار الساعة.\\n\\nواتساب: +20123456789\\nالبريد الإلكتروني: support@anime4giant.com" : "You can contact us via WhatsApp or email for any inquiries or technical support. We are here to serve you 24/7.\\n\\nWhatsApp: +20123456789\\nEmail: support@anime4giant.com"} />}
        {currentView === 'terms-conditions' && <ExtensiveContent title={t.terms} content={t.dir === 'rtl' ? "باستخدامك لموقعنا، فإنك توافق على شروط الاستخدام الخاصة بنا. يمنع استخدام المحتوى لأغراض تجارية دون إذن مسبق. نحن نحتفظ بالحق في تعديل هذه الشروط في أي وقت." : "By using our site, you agree to our terms of use. It is prohibited to use the content for commercial purposes without prior permission. We reserve the right to modify these terms at any time."} />}
        {currentView === 'privacy-policy' && <ExtensiveContent title={t.privacyPolicy} content={t.dir === 'rtl' ? "نحن نحترم خصوصيتكم ونلتزم بحماية بياناتكم الشخصية. نستخدم ملفات تعريف الارتباط لتحسين تجربة المستخدم فقط. لا نقوم بمشاركة بياناتكم مع أي طرف ثالث." : "We respect your privacy and are committed to protecting your personal data. We use cookies to improve the user experience only. We do not share your data with any third party."} />}
        
        {currentView === 'notifications' && (
           <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20 px-2">
              <h2 className="text-xl font-black border-r-8 border-red-600 pr-4 uppercase text-white">{t.notifications}</h2>
              <div className="grid gap-4 sm:gap-6">
                {notifications.map(n => (
                   <div key={n.id} className="glass-effect p-4 sm:p-8 rounded-2xl sm:rounded-[3rem] border border-white/5 flex gap-4 sm:gap-8 shadow-2xl items-start">
                      <div className="flex-1 space-y-1 sm:space-y-3">
                         <h3 className="font-black text-sm sm:text-xl text-white">{n.title}</h3>
                         <p className="text-gray-400 text-[10px] sm:text-base leading-relaxed">{n.message}</p>
                         <p className="text-[7px] text-gray-600 font-black uppercase">{new Date(n.timestamp).toLocaleDateString()}</p>
                      </div>
                      {isAdmin && <button onClick={() => deleteDoc(doc(db, 'notifications', n.id))} className="text-red-500 p-1"><Trash2 size={14}/></button>}
                   </div>
                ))}
              </div>
           </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-[400] bg-black/70 backdrop-blur-3xl border-t border-white/5 px-1 sm:px-6 pb-6 pt-3 flex justify-around items-center shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        {[
          { id: 'home', icon: Home, label: t.home },
          { id: 'posts-list', icon: Newspaper, label: t.postsTitle },
          { id: 'super-giant', icon: Flame, label: t.premium },
          { id: 'profile', icon: UserCircle, label: t.yourAccount },
          { id: 'novels', icon: BookOpen, label: t.novels },
          { id: 'forum', icon: MessageSquare, label: t.forum },
          { id: 'notifications', icon: Bell, label: t.notifications }
        ].map(item => (
          <button key={item.id} onClick={() => setView(item.id as any)} className={\`flex flex-col items-center gap-1 transition-all duration-300 active:scale-90 \${currentView === item.id || (item.id === 'home' && currentView === 'post-view') || (item.id === 'posts-list' && currentView === 'post-view') ? 'text-red-600 scale-110' : 'text-gray-500 hover:text-white'}\`}>
            <item.icon size={currentView === item.id ? 22 : 16} fill={currentView === item.id || (item.id === 'home' && currentView === 'post-view') || (item.id === 'posts-list' && currentView === 'post-view') ? "currentColor" : "none"} />
            <span className={\`text-[5px] sm:text-[9px] font-black uppercase tracking-wider transition-all \${currentView === item.id ? 'opacity-100' : 'opacity-60'}\`}>{item.label}</span>
          </button>
        ))}
      </nav>

      {showLogin && <JoinPortal onClose={() => setShowLogin(false)} />}

      {!cookieAccepted && (
        <div className="fixed bottom-24 left-4 right-4 z-[500] bg-black/90 backdrop-blur-3xl border border-white/10 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
           <p className="text-[10px] sm:text-xs text-gray-400 text-center sm:text-right">{t.cookieConsent}</p>
           <button onClick={() => { setCookieAccepted(true); localStorage.setItem('cookie_accepted', 'true'); }} className="bg-red-600 px-6 py-2 rounded-xl font-black text-white text-[10px] uppercase shadow-lg">
              {t.accept}
           </button>
        </div>
      )}

      {selectedMedia && <SelectedMedia />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}`;

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJtYXBwaW5ncyI6IkFBQUEsZUFBZTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEiLCJuYW1lcyI6W10sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VzIjpbIkFwcC50c3giXSwic291cmNlc0NvbnRlbnQiOlsiZXhwb3J0IGRlZmF1bHQgXCJpbXBvcnQgUmVhY3QsIHsgdXNlU3RhdGUsIHVzZUVmZmVjdCwgY3JlYXRlQ29udGV4dCwgdXNlQ29udGV4dCwgdXNlUmVmIH0gZnJvbSAncmVhY3QnO1xcbmltcG9ydCB7IFxcbiAgY29sbGVjdGlvbiwgb25TbmFwc2hvdCwgcXVlcnksIG9yZGVyQnksIGFkZERvYywgZG9jLCBcXG4gIGRlbGV0ZURvYywgdXBkYXRlRG9jLCBsaW1pdCwgc2V0RG9jLCB3aGVyZSwgZ2V0RG9jc1xcbn0gZnJvbSAnZmlyZWJhc2UvZmlyZXN0b3JlJztcXG5pbXBvcnQgeyBkYiB9IGZyb20gJy4vZmlyZWJhc2UnO1xcbmltcG9ydCBKU1ppcCBmcm9tICdqc3ppcCc7XFxuaW1wb3J0IHsgc2F2ZUFzIH0gZnJvbSAnZmlsZS1zYXZlcic7XFxuaW1wb3J0IHsgVmlkZW8sIEJvb2ssIENhdGVnb3J5LCBTdWJzY3JpcHRpb25QbGFuLCBWaWV3LCBGb3J1bU1lc3NhZ2UsIEFwcE5vdGlmaWNhdGlvbiwgQ29tbWVudCwgUG9zdCwgRHVyYXRpb25Vbml0LCBTZWFzb24gfSBmcm9tICcuL3R5cGVzJztcXG5pbXBvcnQgeyBcXG4gIEhvbWUsIEZsYW1lLCBNZXNzYWdlU3F1YXJlLCBMb2NrLCBTZXR0aW5ncywgVHJhc2gyLCBYLCBTZW5kLCBCb29rT3BlbiwgXFxuICBDaGV2cm9uTGVmdCwgQmVsbCwgU2hpZWxkQ2hlY2ssIFBsYXksIFBob25lQ2FsbCwgSW5mbywgR2xvYmUyLCBTaGllbGRBbGVydCwgTWVzc2FnZUNpcmNsZSwgRXh0ZXJuYWxMaW5rLCBVc2VyUGx1cywgQ2FsZW5kYXIsIEVkaXQzLCBOZXdzcGFwZXIsIFJlcGx5LCBMb2dPdXQsIEhhcmREcml2ZSwgQ2FtZXJhLFxcbiAgVmlkZW8gYXMgVmlkZW9JY29uLCBVc2VyQ2lyY2xlLCBTZWFyY2gsIERvd25sb2FkLCBTaGFyZTIsIExheWVyc1xcbn0gZnJvbSAnbHVjaWRlLXJlYWN0JztcXG5cXG5jb25zdCBMT0dPX1VSTCA9IFxcXCJodHRwczovL2ltYWdlcy51bnNwbGFzaC5jb20vcGhvdG8tMTU3ODYzMjI5MjMzNS1kZjNhYmJiMGQ1ODY/YXV0bz1mb3JtYXQmZml0PWNyb3AmcT04MCZ3PTEwMDBcXFwiOyBcXG5cXG5jb25zdCBmb3JtYXRFbWJlZFVybCA9ICh1cmw6IHN0cmluZykgPT4ge1xcbiAgaWYgKCF1cmwpIHJldHVybiAnJztcXG4gIGlmICh1cmwuc3RhcnRzV2l0aCgnZGF0YTonKSkgcmV0dXJuIHVybDtcXG4gIFxcbiAgdHJ5IHtcXG4gICAgLy8gSWYgaXQncyBhbHJlYWR5IGFuIGVtYmVkIFVSTCwgcmV0dXJuIGl0XFxuICAgIGlmICh1cmwuaW5jbHVkZXMoJy9lbWJlZC8nKSB8fCB1cmwuaW5jbHVkZXMoJy9wcmV2aWV3JykgfHwgdXJsLmluY2x1ZGVzKCdwbGF5ZXIuJykgfHwgdXJsLmluY2x1ZGVzKCd2aWRlb2VtYmVkJykpIHJldHVybiB1cmw7XFxuXFxuICAgIGNvbnN0IHVyaSA9IG5ldyBVUkwodXJsKTtcXG4gICAgXFxuICAgIC8vIFlvdVR1YmVcXG4gICAgaWYgKHVyaS5ob3N0bmFtZS5pbmNsdWRlcygneW91dHViZS5jb20nKSB8fCB1cmkuaG9zdG5hbWUuaW5jbHVkZXMoJ3lvdXR1LmJlJykpIHtcXG4gICAgICBsZXQgdmlkZW9JZCA9ICcnO1xcbiAgICAgIGlmICh1cmkucGF0aG5hbWUuaW5jbHVkZXMoJy9zaG9ydHMvJykpIHtcXG4gICAgICAgIHZpZGVvSWQgPSB1cmkucGF0aG5hbWUuc3BsaXQoJy9zaG9ydHMvJylbMV0uc3BsaXQoJy8nKVswXS5zcGxpdCgnPycpWzBdO1xcbiAgICAgIH0gZWxzZSBpZiAodXJpLnNlYXJjaFBhcmFtcy5oYXMoJ3YnKSkge1xcbiAgICAgICAgdmlkZW9JZCA9IHVyaS5zZWFyY2hQYXJhbXMuZ2V0KCd2JykhO1xcbiAgICAgIH0gZWxzZSBpZiAodXJpLmhvc3RuYW1lLmluY2x1ZGVzKCd5b3V0dS5iZScpKSB7XFxuICAgICAgICB2aWRlb0lkID0gdXJpLnBhdGhuYW1lLnNwbGl0KCcvJylbMV07XFxuICAgICAgfVxcbiAgICAgIGlmICh2aWRlb0lkKSByZXR1cm4gYGh0dHBzOi8vd3d3LnlvdXR1YmUuY29tL2VtYmVkLyR7dmlkZW9JZH0/YXV0b3BsYXk9MCZyZWw9MCZtb2Rlc3RicmFuZGluZz0xJmVuYWJsZWpzYXBpPTEmb3JpZ2luPSR7d2luZG93LmxvY2F0aW9uLm9yaWdpbn1gO1xcbiAgICB9XFxuICAgIFxcbiAgICAvLyBGYWNlYm9va1xcbiAgICBpZiAodXJpLmhvc3RuYW1lLmluY2x1ZGVzKCdmYWNlYm9vay5jb20nKSkge1xcbiAgICAgIHJldHVybiBgaHR0cHM6Ly93d3cuZmFjZWJvb2suY29tL3BsdWdpbnMvdmlkZW8ucGhwP2hyZWY9JHtlbmNvZGVVUklDb21wb25lbnQodXJsKX0mc2hvd190ZXh0PTAmd2lkdGg9NTYwYDtcXG4gICAgfVxcbiAgICBcXG4gICAgLy8gVGlrVG9rXFxuICAgIGlmICh1cmkuaG9zdG5hbWUuaW5jbHVkZXMoJ3Rpa3Rvay5jb20nKSkge1xcbiAgICAgIGNvbnN0IHBhcnRzID0gdXJpLnBhdGhuYW1lLnNwbGl0KCcvJyk7XFxuICAgICAgY29uc3QgdmlkZW9JZCA9IHBhcnRzW3BhcnRzLmxlbmd0aCAtIDFdIHx8IHBhcnRzW3BhcnRzLmxlbmd0aCAtIDJdO1xcbiAgICAgIGlmICh2aWRlb0lkICYmICFpc05hTihOdW1iZXIodmlkZW9JZCkpKSB7XFxuICAgICAgICByZXR1cm4gYGh0dHBzOi8vd3d3LnRpa3Rvay5jb20vZW1iZWQvdjIvJHt2aWRlb0lkfWA7XFxuICAgICAgfVxcbiAgICB9XFxuICAgIFxcbiAgICAvLyBJbnN0YWdyYW1cXG4gICAgaWYgKHVyaS5ob3N0bmFtZS5pbmNsdWRlcygnaW5zdGFncmFtLmNvbScpKSB7XFxuICAgICAgbGV0IGNsZWFuVXJsID0gdXJsLnNwbGl0KCc/JylbMF07XFxuICAgICAgaWYgKCFjbGVhblVybC5lbmRzV2l0aCgnLycpKSBjbGVhblVybCArPSAnLyc7XFxuICAgICAgcmV0dXJuIGAke2NsZWFuVXJsfWVtYmVkYDtcXG4gICAgfVxcblxcbiAgICAvLyBHb29nbGUgRHJpdmVcXG4gICAgaWYgKHVyaS5ob3N0bmFtZS5pbmNsdWRlcygnZHJpdmUuZ29vZ2xlLmNvbScpKSB7XFxuICAgICAgcmV0dXJuIHVybC5yZXBsYWNlKC9cXFxcL3ZpZXcoXFxcXD8uKik/JC8sICcvcHJldmlldycpLnJlcGxhY2UoL1xcXFwvZWRpdChcXFxcPy4qKT8kLywgJy9wcmV2aWV3Jyk7XFxuICAgIH1cXG4gICAgXFxuICAgIC8vIERhaWx5bW90aW9uXFxuICAgIGlmICh1cmkuaG9zdG5hbWUuaW5jbHVkZXMoJ2RhaWx5bW90aW9uLmNvbScpIHx8IHVyaS5ob3N0bmFtZS5pbmNsdWRlcygnZGFpLmx5JykpIHtcXG4gICAgICAgY29uc3QgdmlkZW9JZCA9IHVyaS5ob3N0bmFtZS5pbmNsdWRlcygnZGFpLmx5JykgPyB1cmkucGF0aG5hbWUuc3BsaXQoJy8nKVsxXSA6IHVyaS5wYXRobmFtZS5zcGxpdCgnL3ZpZGVvLycpWzFdPy5zcGxpdCgnXycpWzBdO1xcbiAgICAgICBpZiAodmlkZW9JZCkgcmV0dXJuIGBodHRwczovL3d3dy5kYWlseW1vdGlvbi5jb20vZW1iZWQvdmlkZW8vJHt2aWRlb0lkfWA7XFxuICAgIH1cXG5cXG4gICAgLy8gVmltZW9cXG4gICAgaWYgKHVyaS5ob3N0bmFtZS5pbmNsdWRlcygndmltZW8uY29tJykpIHtcXG4gICAgICBjb25zdCB2aWRlb0lkID0gdXJpLnBhdGhuYW1lLnNwbGl0KCcvJykucG9wKCk7XFxuICAgICAgaWYgKHZpZGVvSWQpIHJldHVybiBgaHR0cHM6Ly9wbGF5ZXIudmltZW8uY29tL3ZpZGVvLyR7dmlkZW9JZH1gO1xcbiAgICB9XFxuXFxuICAgIC8vIE9LLnJ1XFxuICAgIGlmICh1cmkuaG9zdG5hbWUuaW5jbHVkZXMoJ29rLnJ1JykpIHtcXG4gICAgICBjb25zdCB2aWRlb0lkID0gdXJpLnBhdGhuYW1lLnNwbGl0KCcvJykucG9wKCk7XFxuICAgICAgaWYgKHZpZGVvSWQpIHJldHVybiBgaHR0cHM6Ly9vay5ydS92aWRlb2VtYmVkLyR7dmlkZW9JZH1gO1xcbiAgICB9XFxuXFxuICB9IGNhdGNoIChlKSB7XFxuICAgIHJldHVybiB1cmw7XFxuICB9XFxuICByZXR1cm4gdXJsO1xcbn07XFxuXFxuY29uc3QgdHJhbnNsYXRpb25zID0ge1xcbiAgYXI6IHtcXG4gICAgc2l0ZU5hbWU6IFxcXCLYudmF2YTYp9mCNNin2YTYp9mG2YrZhdmKXFxcIiwgaG9tZTogXFxcItin2YTYsdim2YrYs9mK2KlcXFwiLCBwcmVtaXVtOiBcXFwi2KjZiNin2KjYqSDYp9mE2LnZhdin2YTZgtipXFxcIiwgbm92ZWxzOiBcXFwi2K7Ystin2YbYqSDYp9mE2LHZiNin2YrYp9iqXFxcIiwgZm9ydW06IFxcXCLZhdis2YTYsyDYp9mE2LnZhdin2YTZgtipXFxcIiwgbm90aWZpY2F0aW9uczogXFxcItin2YTYqtmG2KjZitmH2KfYqlxcXCIsIGFkbWluOiBcXFwi2YjYrdiv2Kkg2KfZhNmC2YrYp9iv2KlcXFwiLCBzdXBlckdpYW50OiBcXFwi2K3Ytdix2YrYp9iqINin2YTZhtiu2KjYqVxcXCIsIGZyZWVWaWRlb3M6IFxcXCLZgdmK2K/ZitmI2YfYp9iqINmF2KrYp9it2KlcXFwiLCBmcmVlTm92ZWxzOiBcXFwi2LHZiNin2YrYp9iqINmF2KrYp9it2KlcXFwiLCBzdXBlck5vdmVsczogXFxcItix2YjYp9mK2KfYqiDYp9mE2YbYrtio2KlcXFwiLCBiYWNrOiBcXFwi2LHYrNmI2LlcXFwiLCBzZW5kOiBcXFwi2KXYsdiz2KfZhFxcXCIsIHN1YlN0YXR1czogXFxcItit2KfZhNipINin2YTYp9i02KrYsdin2YNcXFwiLCBhY3RpdmU6IFxcXCLZhti02LdcXFwiLCBleHBpcmVkOiBcXFwi2YXZhtiq2YfZilxcXCIsIGRheXM6IFxcXCLYo9mK2KfZhVxcXCIsIGhvdXJzOiBcXFwi2LPYp9i52KlcXFwiLCBtaW51dGVzOiBcXFwi2K/ZgtmK2YLYqVxcXCIsIHNlY29uZHM6IFxcXCLYq9in2YbZitipXFxcIiwgbG9naW5UaXRsZTogXFxcItio2YjYp9io2Kkg2K/YrtmI2YQg2KfZhNi52YXYp9mE2YLYqVxcXCIsIHlvdXJOYW1lOiBcXFwi2KfYs9mFINin2YTYudmF2YTYp9mCXFxcIiwgZW50ZXJXb3JsZDogXFxcItiv2K7ZiNmEINi52KfZhNmFINin2YTYudmF2KfZhNmC2KlcXFwiLCBjb250YWN0VXM6IFxcXCLYp9iq2LXZhCDYqNmG2KdcXFwiLCBhYm91dFVzOiBcXFwi2YXZhiDZhtit2YZcXFwiLCAgICBwcml2YWN5UG9saWN5OiBcXFwi2KfZhNiu2LXZiNi12YrYqSDZiNin2YTYo9mF2KfZhlxcXCIsIGpvaW5VczogXFxcItin2YbYttmFINil2YTZitmG2KdcXFwiLCBkaXI6IFxcXCJydGxcXFwiLCBsYW5nOiBcXFwi2KfZhNi52LHYqNmK2KlcXFwiLCBzdWJUeXBlOiBcXFwi2YbZiNi5INin2YTYqNin2YLYqVxcXCIsIHRpbWVMZWZ0OiBcXFwi2KfZhNmI2YLYqiDYp9mE2YXYqtio2YLZilxcXCIsIHN1YnNjcmliZU5vdzogXFxcItiq2YHYudmK2YQg2KfZhNi52YXZhNin2YIg2KfZhNii2YZcXFwiLCBsZTogXFxcItis2YbZitipXFxcIiwgdmlld0Zyb21Tb3VyY2U6IFxcXCLYp9mE2YXYtNin2YfYr9ipINmF2YYg2KfZhNmF2LXYr9ixXFxcIiwgdmlld09yaWdpbmFsOiBcXFwi2KfZhNmF2LTYutmEINin2YTYo9i12YTZilxcXCIsIGNvbW1lbnRzOiBcXFwi2KfZhNiq2LnZhNmK2YLYp9iqXFxcIiwgd3JpdGVDb21tZW50OiBcXFwi2KfZg9iq2Kgg2KrYudmE2YrZgtmDINmH2YbYpy4uLlxcXCIsIGZvcnVtUGxhY2Vob2xkZXI6IFxcXCLYp9mD2KrYqCDYsdiz2KfZhNipINmE2YTZhdis2YTYsy4uLlxcXCIsIHJlcGx5OiBcXFwi2LHYr1xcXCIsIGVkaXQ6IFxcXCLYqti52K/ZitmEXFxcIiwgZGVsZXRlOiBcXFwi2K3YsNmBXFxcIiwgdW5pdDogXFxcItin2YTZiNit2K/YqVxcXCIsIHByaWNlOiBcXFwi2KfZhNiz2LnYsVxcXCIsIGR1cmF0aW9uOiBcXFwi2KfZhNmF2K/YqVxcXCIsIGFkZEJ0bjogXFxcItil2LbYp9mB2Kkg2KfZhNii2YZcXFwiLCBwb3N0c1RpdGxlOiBcXFwi2KfZhNmF2YbYtNmI2LHYp9iqXFxcIiwgbWFuYWdlbWVudDogXFxcItil2K/Yp9ix2KlcXFwiLCByZXF1ZXN0czogXFxcItin2YTYt9mE2KjYp9iqXFxcIiwgY29udGVudDogXFxcItin2YTZhdit2KrZiNmJXFxcIiwgcGxhbnM6IFxcXCLYp9mE2KjYp9mC2KfYqlxcXCIsIHVzZXJzOiBcXFwi2KfZhNij2LnYttin2KFcXFwiLCBwb3N0czogXFxcItin2YTZhdmG2LTZiNix2KfYqlxcXCIsIGVsaXRlOiBcXFwi2KfZhNmG2K7YqNipXFxcIiwgZnJlZTogXFxcItmF2KrYp9itXFxcIiwgbG9naW5Qcm9tcHQ6IFxcXCLYp9mE2YjYtdmI2YQg2YTZhNi52YXYp9mE2YLYqSDZgdmC2LdcXFwiLCBhcHByb3ZlOiBcXFwi2KrZgdi52YrZhFxcXCIsIGZvcnVtTWdtdDogXFxcItin2YTZhdis2YTYs1xcXCIsIG5vUmVxdWVzdHM6IFxcXCLZhNinINiq2YjYrNivINi32YTYqNin2Kog2K3Yp9mE2YrYp9mLXFxcIiwgbm9NZXNzYWdlczogXFxcItmE2Kcg2KrZiNis2K8g2LHYs9in2KbZhCDZgdmKINin2YTZhdis2YTYs1xcXCIsIHVwbG9hZEltZzogXFxcItix2YHYuSDYtdmI2LHYqVxcXCIsIGltZ0xpbms6IFxcXCLYsdin2KjYtyDYtdmI2LHYqVxcXCIsIGRlbGV0ZUFsbDogXFxcItit2LDZgSDYp9mE2YPZhFxcXCIsIHN1YnNjcmliZVByb21wdDogXFxcItin2LTYqtix2YMg2YHZiiDYqNin2YLYqSDZhNiq2LPYqtmB2YrYryDZhdmGINin2YTZhdmK2LLYp9iqINin2YTYudmF2YTYp9mC2KlcXFwiLCBwcm9maWxlOiBcXFwi2YXZhNmBINin2YTYudmF2YTYp9mCXFxcIiwgbG9nb3V0OiBcXFwi2KrYs9is2YrZhCDYrtix2YjYrFxcXCIsIHJlcXVlc3RzVGFiOiBcXFwi2KfZhNi32YTYqNin2KpcXFwiLCBjb250ZW50VGFiOiBcXFwi2KfZhNmF2K3YqtmI2YlcXFwiLCBwbGFuc1RhYjogXFxcItin2YTYqNin2YLYp9iqXFxcIiwgdXNlcnNUYWI6IFxcXCLYp9mE2KPYudi22KfYoVxcXCIsIGZvcnVtVGFiOiBcXFwi2KfZhNmF2KzZhNizXFxcIiwgY29tbWVudHNUYWI6IFxcXCLYp9mE2KrYudmE2YrZgtin2KpcXFwiLCBhZG1pblJhbms6IFxcXCLZhdmE2YMg2KfZhNi52YXYp9mE2YLYqVxcXCIsIHVzZXJSYW5rOiBcXFwi2LnZhdmE2KfZglxcXCIsIGZvcnVtTG9ja2VkOiBcXFwi2YfYsNinINin2YTZhdis2YTYsyDZhdiu2LXYtSDZhNmE2LnZhdin2YTZgtipINin2YTZhdi02KrYsdmD2YrZhiDZgdmC2LcuINmB2LnZhCDYp9i02KrYsdin2YPZgyDZhNiq2YbYttmFINil2YTZitmG2KchXFxcIiwgcmVwbHlUbzogXFxcItix2K8g2LnZhNmJXFxcIiwgbXV0ZTogXFxcItmD2KrZhSDYp9mE2YXYsdin2LPZhNipXFxcIiwgdW5tdXRlOiBcXFwi2KXZhNi62KfYoSDYp9mE2YPYqtmFXFxcIiwgYmFuOiBcXFwi2LfYsdivINin2YTYudmF2YTYp9mCXFxcIiwgdW5iYW46IFxcXCLYpdi52KfYr9ipINin2YTYudmF2YTYp9mCXFxcIiwgdXBsb2FkRnJvbURldmljZTogXFxcItmF2YYg2KfZhNis2YfYp9iyXFxcIiwgdXBsb2FkRnJvbVVybDogXFxcItix2KfYqNi3INiu2KfYsdis2YpcXFwiLCB0aW1lTGVmdFNob3J0OiBcXFwi2YXYqtio2YLZilxcXCIsIHNvdXJjZVVybDogXFxcItix2KfYqNi3INin2YTZhdi12K/YsVxcXCIsIG1vbnRoczogXFxcItij2LTZh9ixXFxcIiwgdGVybXM6IFxcXCLYp9mE2LTYsdmI2Lcg2YjYp9mE2KPYrdmD2KfZhVxcXCIsIGNvb2tpZUNvbnNlbnQ6IFxcXCLZhtit2YYg2YbYs9iq2K7Yr9mFINmF2YTZgdin2Kog2KrYudix2YrZgSDYp9mE2KfYsdiq2KjYp9i3INmE2KrYrdiz2YrZhiDYqtis2LHYqNiq2YMuINio2KfYs9iq2K7Yr9in2YXZgyDZhNmF2YjZgti52YbYp9iMINmB2KXZhtmDINiq2YjYp9mB2YIg2LnZhNmJINiw2YTZgy5cXFwiLCBhY2NlcHQ6IFxcXCLZhdmI2KfZgdmCXFxcIixcXG4gICAgeW91ckFjY291bnQ6IFxcXCLYrdiz2KfYqNmDXFxcIiwgbGlua0tleTogXFxcItmF2YHYqtin2K0g2KfZhNix2KjYt1xcXCIsIGxvZ2luV2l0aEtleTogXFxcItin2YTYr9iu2YjZhCDYqNmF2YHYqtin2K0g2KfZhNix2KjYt1xcXCIsIGVudGVyS2V5OiBcXFwi2KPYr9iu2YQg2YXZgdiq2KfYrSDYp9mE2LHYqNi3INin2YTYrtin2LUg2KjZg1xcXCIsIGNvcHlLZXk6IFxcXCLZhtiz2K4g2KfZhNmF2YHYqtin2K1cXFwiLCBrZXlDb3BpZWQ6IFxcXCLYqtmFINin2YTZhtiz2K4hXFxcIiwga2V5TG9naW46IFxcXCLYr9iu2YjZhCDYqNin2YTZhdmB2KrYp9itXFxcIixcXG4gICAgc2Vhc29uczogXFxcItin2YTZhdmI2KfYs9mFINmI2KfZhNmF2KzZhdmI2LnYp9iqXFxcIiwgYWRkU2Vhc29uOiBcXFwi2KXYttin2YHYqSDZhdmI2LPZhVxcXCIsIHNlbGVjdFZpZGVvczogXFxcItin2K7YqtixINin2YTZgdmK2K/ZitmI2YfYp9iqXFxcIiwgc2Vhc29uTmFtZTogXFxcItin2LPZhSDYp9mE2YXZiNiz2YVcXFwiLCBzZWFzb25EZXNjOiBcXFwi2YjYtdmBINin2YTZhdmI2LPZhVxcXCIsIHNlYXNvbkNvdmVyOiBcXFwi2LrZhNin2YEg2KfZhNmF2YjYs9mFXFxcIiwgc2VhcmNoOiBcXFwi2KjYrdirXFxcIiwgZG93bmxvYWQ6IFxcXCLYqtmG2LLZitmEXFxcIiwgc2hhcmU6IFxcXCLZhdi02KfYsdmD2KlcXFwiLCBhbGxvd0Rvd25sb2FkOiBcXFwi2KfZhNiz2YXYp9itINio2KfZhNiq2YbYstmK2YRcXFwiLCBzZWFyY2hQbGFjZWhvbGRlcjogXFxcItin2KjYrdirINi52YYg2YHZitiv2YrZiNiMINio2KfZgtip2Iwg2YXZhti02YjYsdiMINij2Ygg2YXZiNiz2YUuLi5cXFwiLCBub1Jlc3VsdHM6IFxcXCLZhNinINiq2YjYrNivINmG2KrYp9im2Kwg2YTZhNio2K3Yq1xcXCIsIHNlYXNvbnNUYWI6IFxcXCLYp9mE2YXZiNin2LPZhVxcXCIsXFxuICAgIHNldHRpbmdzVGFiOiBcXFwi2KfZhNil2LnYr9in2K/Yp9iqXFxcIiwgZG93bmxvYWRQcm9qZWN0OiBcXFwi2KrZhtiy2YrZhCDZhdmE2YHYp9iqINin2YTZhdi02LHZiNi5XFxcIiwgYWRtaW5OYW1lTGFiZWw6IFxcXCLYp9iz2YUg2YXZhNmDINin2YTYudmF2KfZhNmC2KkgKNin2YTYo9iv2YXZhilcXFwiLCBzYXZlU2V0dGluZ3M6IFxcXCLYrdmB2Lgg2KfZhNil2LnYr9in2K/Yp9iqXFxcIlxcbiAgfSxcXG4gIGVuOiB7XFxuICAgIHNpdGVOYW1lOiBcXFwiQW5pbWU0R2lhbnRcXFwiLCBob21lOiBcXFwiSG9tZVxcXCIsIHByZW1pdW06IFxcXCJHaWFudHMgUG9ydGFsXFxcIiwgbm92ZWxzOiBcXFwiTm92ZWxzIFZhdWx0XFxcIiwgZm9ydW06IFxcXCJHaWFudHMgQ291bmNpbFxcXCIsIG5vdGlmaWNhdGlvbnM6IFxcXCJOb3RpZmljYXRpb25zXFxcIiwgYWRtaW46IFxcXCJDb250cm9sIFVuaXRcXFwiLCBzdXBlckdpYW50OiBcXFwiRWxpdGUgRXhjbHVzaXZlc1xcXCIsIGZyZWVWaWRlb3M6IFxcXCJGcmVlIFZpZGVvc1xcXCIsIGZyZWVOb3ZlbHM6IFxcXCJGcmVlIE5vdmVsc1xcXCIsIHN1cGVyTm92ZWxzOiBcXFwiRWxpdGUgTm92ZWxzXFxcIiwgYmFjazogXFxcIkJhY2tcXFwiLCBzZW5kOiBcXFwiU2VuZFxcXCIsIHN1YlN0YXR1czogXFxcIlN1YnNjcmlwdGlvblxcXCIsIGFjdGl2ZTogXFxcIkFjdGl2ZVxcXCIsIGV4cGlyZWQ6IFxcXCJFeHBpcmVkXFxcIiwgZGF5czogXFxcIkRheXNcXFwiLCBob3VyczogXFxcIkhyc1xcXCIsIG1pbnV0ZXM6IFxcXCJNaW5cXFwiLCBzZWNvbmRzOiBcXFwiU2VjXFxcIiwgbG9naW5UaXRsZTogXFxcIkdpYW50cyBMb2dpblxcXCIsIHlvdXJOYW1lOiBcXFwiWW91ciBOYW1lXFxcIiwgZW50ZXJXb3JsZDogXFxcIkVudGVyIFdvcmxkXFxcIiwgY29udGFjdFVzOiBcXFwiQ29udGFjdFxcXCIsIGFib3V0VXM6IFxcXCJBYm91dCBVc1xcXCIsIHByaXZhY3lQb2xpY3k6IFxcXCJQcml2YWN5IFBvbGljeVxcXCIsIGpvaW5VczogXFxcIkpvaW4gVXNcXFwiLCBkaXI6IFxcXCJsdHJcXFwiLCBsYW5nOiBcXFwiRW5nbGlzaFxcXCIsIHN1YlR5cGU6IFxcXCJQbGFuXFxcIiwgdGltZUxlZnQ6IFxcXCJUaW1lIExlZnRcXFwiLCBzdWJzY3JpYmVOb3c6IFxcXCJBY3RpdmF0ZSBOb3dcXFwiLCBsZTogXFxcIkVHUFxcXCIsIHZpZXdGcm9tU291cmNlOiBcXFwiVmlldyBmcm9tIFNvdXJjZVxcXCIsIHZpZXdPcmlnaW5hbDogXFxcIk9yaWdpbmFsXFxcIiwgY29tbWVudHM6IFxcXCJDb21tZW50c1xcXCIsIHdyaXRlQ29tbWVudDogXFxcIkNvbW1lbnQuLi5cXFwiLCBmb3J1bVBsYWNlaG9sZGVyOiBcXFwiTWVzc2FnZSB0byBjb3VuY2lsLi4uXFxcIiwgcmVwbHk6IFxcXCJSZXBseVxcXCIsIGVkaXQ6IFxcXCJFZGl0XFxcIiwgZGVsZXRlOiBcXFwiRGVsZXRlXFxcIiwgdW5pdDogXFxcIlVuaXRcXFwiLCBwcmljZTogXFxcIlByaWNlXFxcIiwgZHVyYXRpb246IFxcXCJEdXJhdGlvblxcXCIsIGFkZEJ0bjogXFxcIkFkZCBOb3dcXFwiLCBwb3N0c1RpdGxlOiBcXFwiUG9zdHNcXFwiLCBtYW5hZ2VtZW50OiBcXFwiTWFuYWdlbWVudFxcXCIsIHJlcXVlc3RzOiBcXFwiUmVxdWVzdHNcXFwiLCBjb250ZW50OiBcXFwiQ29udGVudFxcXCIsIHBsYW5zOiBcXFwiUGxhbnNcXFwiLCB1c2VyczogXFxcIlVzZXJzXFxcIiwgcG9zdHM6IFxcXCJQb3N0c1xcXCIsIGVsaXRlOiBcXFwiRWxpdGVcXFwiLCBmcmVlOiBcXFwiRnJlZVxcXCIsIGxvZ2luUHJvbXB0OiBcXFwiR2lhbnRzIE9ubHlcXFwiLCBhcHByb3ZlOiBcXFwiQXBwcm92ZVxcXCIsIGZvcnVtTWdtdDogXFxcIkNvdW5jaWxcXFwiLCBub1JlcXVlc3RzOiBcXFwiTm8gcmVxdWVzdHNcXFwiLCBub01lc3NhZ2VzOiBcXFwiTm8gbWVzc2FnZXNcXFwiLCB1cGxvYWRJbWc6IFxcXCJVcGxvYWRcXFwiLCBpbWdMaW5rOiBcXFwiSW1hZ2UgTGlua1xcXCIsIGRlbGV0ZUFsbDogXFxcIkRlbGV0ZSBBbGxcXFwiLCBzdWJzY3JpYmVQcm9tcHQ6IFxcXCJTdWJzY3JpYmUgdG8gYmVuZWZpdCBmcm9tIGdpYW50IGZlYXR1cmVzXFxcIiwgcHJvZmlsZTogXFxcIlByb2ZpbGVcXFwiLCBsb2dvdXQ6IFxcXCJMb2dvdXRcXFwiLCByZXF1ZXN0c1RhYjogXFxcIlJlcXVlc3RzXFxcIiwgY29udGVudFRhYjogXFxcIkNvbnRlbnRcXFwiLCBwbGFuc1RhYjogXFxcIlBsYW5zXFxcIiwgdXNlcnNUYWI6IFxcXCJVc2Vyc1xcXCIsIGZvcnVtVGFiOiBcXFwiQ291bmNpbFxcXCIsIGNvbW1lbnRzVGFiOiBcXFwiQ29tbWVudHNcXFwiLCBhZG1pblJhbms6IFxcXCJHaWFudHMgS2luZ1xcXCIsIHVzZXJSYW5rOiBcXFwiR2lhbnRcXFwiLCBmb3J1bUxvY2tlZDogXFxcIlN1YnNjcmliZWQgZ2lhbnRzIG9ubHkhXFxcIiwgcmVwbHlUbzogXFxcIlJlcGx5IHRvXFxcIiwgbXV0ZTogXFxcIk11dGVcXFwiLCB1bm11dGU6IFxcXCJVbm11dGVcXFwiLCBiYW46IFxcXCJCYW5cXFwiLCB1bmJhbjogXFxcIlVuYmFuXFxcIiwgdXBsb2FkRnJvbURldmljZTogXFxcIkRldmljZVxcXCIsIHVwbG9hZEZyb21Vcmw6IFxcXCJFeHRlcm5hbCBVUkxcXFwiLCB0aW1lTGVmdFNob3J0OiBcXFwiTGVmdFxcXCIsIHNvdXJjZVVybDogXFxcIlNvdXJjZSBVUkxcXFwiLCBtb250aHM6IFxcXCJNb250aHNcXFwiLCB0ZXJtczogXFxcIlRlcm1zICYgQ29uZGl0aW9uc1xcXCIsIGNvb2tpZUNvbnNlbnQ6IFxcXCJXZSB1c2UgY29va2llcyB0byBpbXByb3ZlIHlvdXIgZXhwZXJpZW5jZS4gQnkgdXNpbmcgb3VyIHNpdGUsIHlvdSBhZ3JlZSB0byB0aGlzLlxcXCIsIGFjY2VwdDogXFxcIkFjY2VwdFxcXCIsXFxuICAgIHlvdXJBY2NvdW50OiBcXFwiQWNjb3VudFxcXCIsIGxpbmtLZXk6IFxcXCJMaW5rIEtleVxcXCIsIGxvZ2luV2l0aEtleTogXFxcIkxvZ2luIHdpdGggS2V5XFxcIiwgZW50ZXJLZXk6IFxcXCJFbnRlciB5b3VyIGxpbmsga2V5XFxcIiwgY29weUtleTogXFxcIkNvcHkgS2V5XFxcIiwga2V5Q29waWVkOiBcXFwiQ29waWVkIVxcXCIsIGtleUxvZ2luOiBcXFwiS2V5IExvZ2luXFxcIixcXG4gICAgc2Vhc29uczogXFxcIlNlYXNvbnMgJiBDb2xsZWN0aW9uc1xcXCIsIGFkZFNlYXNvbjogXFxcIkFkZCBTZWFzb25cXFwiLCBzZWxlY3RWaWRlb3M6IFxcXCJTZWxlY3QgVmlkZW9zXFxcIiwgc2Vhc29uTmFtZTogXFxcIlNlYXNvbiBOYW1lXFxcIiwgc2Vhc29uRGVzYzogXFxcIkRlc2NyaXB0aW9uXFxcIiwgc2Vhc29uQ292ZXI6IFxcXCJDb3ZlciBJbWFnZVxcXCIsIHNlYXJjaDogXFxcIlNlYXJjaFxcXCIsIGRvd25sb2FkOiBcXFwiRG93bmxvYWRcXFwiLCBzaGFyZTogXFxcIlNoYXJlXFxcIiwgYWxsb3dEb3dubG9hZDogXFxcIkFsbG93IERvd25sb2FkXFxcIiwgc2VhcmNoUGxhY2Vob2xkZXI6IFxcXCJTZWFyY2ggZm9yIHZpZGVvLCBwbGFuLCBwb3N0LCBvciBzZWFzb24uLi5cXFwiLCBub1Jlc3VsdHM6IFxcXCJObyByZXN1bHRzIGZvdW5kXFxcIiwgc2Vhc29uc1RhYjogXFxcIlNlYXNvbnNcXFwiLFxcbiAgICBzZXR0aW5nc1RhYjogXFxcIlNldHRpbmdzXFxcIiwgZG93bmxvYWRQcm9qZWN0OiBcXFwiRG93bmxvYWQgUHJvamVjdCBGaWxlc1xcXCIsIGFkbWluTmFtZUxhYmVsOiBcXFwiR2lhbnRzIEtpbmcgTmFtZSAoQWRtaW4pXFxcIiwgc2F2ZVNldHRpbmdzOiBcXFwiU2F2ZSBTZXR0aW5nc1xcXCJcXG4gIH1cXG59O1xcblxcbmNvbnN0IEFwcENvbnRleHQgPSBjcmVhdGVDb250ZXh0PGFueT4obnVsbCk7XFxuXFxuY29uc3QgdXNlRmlsZVRvQmFzZTY0ID0gKCkgPT4ge1xcbiAgcmV0dXJuIChmaWxlOiBGaWxlKTogUHJvbWlzZTxzdHJpbmc+ID0+IHtcXG4gICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlLCByZWplY3QpID0+IHtcXG4gICAgICBjb25zdCByZWFkZXIgPSBuZXcgRmlsZVJlYWRlcigpO1xcbiAgICAgIHJlYWRlci5vbmxvYWQgPSAoKSA9PiByZXNvbHZlKHJlYWRlci5yZXN1bHQgYXMgc3RyaW5nKTtcXG4gICAgICByZWFkZXIub25lcnJvciA9IHJlamVjdDtcXG4gICAgICByZWFkZXIucmVhZEFzRGF0YVVSTChmaWxlKTtcXG4gICAgfSk7XFxuICB9O1xcbn07XFxuXFxuY29uc3QgQXBwUHJvdmlkZXI6IFJlYWN0LkZDPHsgY2hpbGRyZW46IFJlYWN0LlJlYWN0Tm9kZSB9PiA9ICh7IGNoaWxkcmVuIH0pID0+IHtcXG4gIGNvbnN0IFt1c2VyLCBzZXRVc2VyXSA9IHVzZVN0YXRlPGFueSB8IG51bGw+KG51bGwpO1xcbiAgY29uc3QgW3ZpZGVvcywgc2V0VmlkZW9zXSA9IHVzZVN0YXRlPFZpZGVvW10+KFtdKTtcXG4gIGNvbnN0IFtib29rcywgc2V0Qm9va3NdID0gdXNlU3RhdGU8Qm9va1tdPihbXSk7XFxuICBjb25zdCBbc2Vhc29ucywgc2V0U2Vhc29uc10gPSB1c2VTdGF0ZTxTZWFzb25bXT4oW10pO1xcbiAgY29uc3QgW3BsYW5zLCBzZXRQbGFuc10gPSB1c2VTdGF0ZTxTdWJzY3JpcHRpb25QbGFuW10+KFtdKTtcXG4gIGNvbnN0IFtub3RpZmljYXRpb25zLCBzZXROb3RpZmljYXRpb25zXSA9IHVzZVN0YXRlPEFwcE5vdGlmaWNhdGlvbltdPihbXSk7XFxuICBjb25zdCBbcG9zdHMsIHNldFBvc3RzXSA9IHVzZVN0YXRlPFBvc3RbXT4oW10pO1xcbiAgY29uc3QgW2N1cnJlbnRWaWV3LCBzZXRDdXJyZW50Vmlld10gPSB1c2VTdGF0ZTxWaWV3PignaG9tZScpO1xcbiAgY29uc3QgW2lzQWRtaW4sIHNldElzQWRtaW5dID0gdXNlU3RhdGUoZmFsc2UpO1xcbiAgY29uc3QgW2xvYWRpbmcsIHNldExvYWRpbmddID0gdXNlU3RhdGUodHJ1ZSk7XFxuICBjb25zdCBbc2VsZWN0ZWRNZWRpYSwgc2V0U2VsZWN0ZWRNZWRpYV0gPSB1c2VTdGF0ZTxhbnk+KG51bGwpO1xcbiAgY29uc3QgW3NlbGVjdGVkU2Vhc29uLCBzZXRTZWxlY3RlZFNlYXNvbl0gPSB1c2VTdGF0ZTxTZWFzb24gfCBudWxsPihudWxsKTtcXG4gIGNvbnN0IFtsYW5ndWFnZSwgc2V0TGFuZ3VhZ2VdID0gdXNlU3RhdGU8J2FyJyB8ICdlbic+KCdhcicpO1xcbiAgY29uc3QgW3JlbWFpbmluZ01zLCBzZXRSZW1haW5pbmdNc10gPSB1c2VTdGF0ZTxudW1iZXI+KDApO1xcbiAgY29uc3QgW3Nob3dMb2dpbiwgc2V0U2hvd0xvZ2luXSA9IHVzZVN0YXRlKGZhbHNlKTtcXG4gIGNvbnN0IFtpc0xvZ2dlZCwgc2V0SXNMb2dnZWRdID0gdXNlU3RhdGUoZmFsc2UpO1xcbiAgY29uc3QgW2lzTWVudU9wZW4sIHNldElzTWVudU9wZW5dID0gdXNlU3RhdGUoZmFsc2UpO1xcbiAgY29uc3QgW2Nvb2tpZUFjY2VwdGVkLCBzZXRDb29raWVBY2NlcHRlZF0gPSB1c2VTdGF0ZShsb2NhbFN0b3JhZ2UuZ2V0SXRlbSgnY29va2llX2FjY2VwdGVkJykgPT09ICd0cnVlJyk7XFxuICBjb25zdCBbc2VhcmNoUXVlcnksIHNldFNlYXJjaFF1ZXJ5XSA9IHVzZVN0YXRlKFxcXCJcXFwiKTtcXG4gIGNvbnN0IFthZG1pbk5hbWUsIHNldEFkbWluTmFtZV0gPSB1c2VTdGF0ZSgn2YrYs9mJINmB2LHYrSDZhdmE2YMg2KfZhNi52YXYp9mE2YLZhycpO1xcblxcbiAgY29uc3QgbG9naW5XaXRoTGlua0tleSA9IGFzeW5jIChrZXk6IHN0cmluZykgPT4ge1xcbiAgICBjb25zdCBxID0gcXVlcnkoY29sbGVjdGlvbihkYiwgJ3VzZXJzJyksIHdoZXJlKCdsaW5rS2V5JywgJz09Jywga2V5KSk7XFxuICAgIGNvbnN0IHNuYXAgPSBhd2FpdCBnZXREb2NzKHEpO1xcbiAgICBpZiAoIXNuYXAuZW1wdHkpIHtcXG4gICAgICBjb25zdCB1c2VyRGF0YSA9IHNuYXAuZG9jc1swXS5kYXRhKCk7XFxuICAgICAgY29uc3QgdXNlcklkID0gc25hcC5kb2NzWzBdLmlkO1xcbiAgICAgIGxvY2FsU3RvcmFnZS5zZXRJdGVtKCdnaWFudF91c2VyX2lkJywgdXNlcklkKTtcXG4gICAgICBsb2NhbFN0b3JhZ2Uuc2V0SXRlbSgnZ2lhbnRfbG9nZ2VkJywgJ3RydWUnKTtcXG4gICAgICB3aW5kb3cubG9jYXRpb24ucmVsb2FkKCk7IC8vIFJlbG9hZCB0byBhcHBseSBuZXcgdXNlciBJRFxcbiAgICAgIHJldHVybiB0cnVlO1xcbiAgICB9XFxuICAgIHJldHVybiBmYWxzZTtcXG4gIH07XFxuXFxuICB1c2VFZmZlY3QoKCkgPT4ge1xcbiAgICBjb25zdCBjdXJyZW50TGFuZyA9ICh0cmFuc2xhdGlvbnMgYXMgYW55KVtsYW5ndWFnZV07XFxuICAgIGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5kaXIgPSBjdXJyZW50TGFuZy5kaXI7XFxuICAgIGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5sYW5nID0gbGFuZ3VhZ2U7XFxuICB9LCBbbGFuZ3VhZ2VdKTtcXG5cXG4gIHVzZUVmZmVjdCgoKSA9PiB7XFxuICAgIGxldCBzYXZlZElkID0gbG9jYWxTdG9yYWdlLmdldEl0ZW0oJ2dpYW50X3VzZXJfaWQnKTtcXG4gICAgaWYgKGxvY2FsU3RvcmFnZS5nZXRJdGVtKCdnaWFudF9sb2dnZWQnKSA9PT0gJ3RydWUnKSBzZXRJc0xvZ2dlZCh0cnVlKTtcXG4gICAgaWYgKCFzYXZlZElkKSB7IHNhdmVkSWQgPSBcXFwidXNlcl9cXFwiICsgRGF0ZS5ub3coKTsgbG9jYWxTdG9yYWdlLnNldEl0ZW0oJ2dpYW50X3VzZXJfaWQnLCBzYXZlZElkKTsgfVxcblxcbiAgICBjb25zdCB1bnN1YlVzZXIgPSBvblNuYXBzaG90KGRvYyhkYiwgJ3VzZXJzJywgc2F2ZWRJZCksIGFzeW5jIChzbmFwKSA9PiB7XFxuICAgICAgaWYgKHNuYXAuZXhpc3RzKCkpIHtcXG4gICAgICAgIGNvbnN0IGRhdGEgPSBzbmFwLmRhdGEoKTtcXG4gICAgICAgIGlmIChkYXRhLmlzQmFubmVkKSB7IFxcbiAgICAgICAgICBhbGVydChcXFwi2KPZhtiqINmF2LfYsdmI2K8g2YXZhiDZh9iw2Ycg2YXZhdmE2YPYqS5cXFwiKTsgXFxuICAgICAgICAgIHNldElzTG9nZ2VkKGZhbHNlKTsgXFxuICAgICAgICAgIGxvY2FsU3RvcmFnZS5zZXRJdGVtKCdnaWFudF9sb2dnZWQnLCAnZmFsc2UnKTtcXG4gICAgICAgICAgcmV0dXJuOyBcXG4gICAgICAgIH1cXG4gICAgICAgIFxcbiAgICAgICAgLy8gRW5zdXJlIGxpbmtLZXkgZXhpc3RzIGZvciBleGlzdGluZyB1c2Vyc1xcbiAgICAgICAgaWYgKCFkYXRhLmxpbmtLZXkpIHtcXG4gICAgICAgICAgY29uc3QgbGlua0tleSA9IFxcXCJHSy1cXFwiICsgTWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc3Vic3RyaW5nKDIsIDEwKS50b1VwcGVyQ2FzZSgpO1xcbiAgICAgICAgICBhd2FpdCB1cGRhdGVEb2MoZG9jKGRiLCAndXNlcnMnLCBzYXZlZElkKSwgeyBsaW5rS2V5IH0pO1xcbiAgICAgICAgfVxcblxcbiAgICAgICAgc2V0VXNlcih7IGlkOiBzbmFwLmlkLCAuLi5kYXRhIH0pO1xcbiAgICAgICAgaWYgKGRhdGEubmFtZSA9PT0gYWRtaW5OYW1lIHx8IGRhdGEubmFtZSA9PT0gJ9mK2LPZiSDZgdix2K0g2YXZhNmDINin2YTYudmF2KfZhNmC2YcnKSBzZXRJc0FkbWluKHRydWUpO1xcbiAgICAgICAgZWxzZSBzZXRJc0FkbWluKGZhbHNlKTtcXG5cXG4gICAgICAgIGlmIChkYXRhLmlzU3Vic2NyaWJlZCAmJiBkYXRhLnN1YnNjcmlwdGlvbkVuZERhdGUgJiYgTnVtYmVyKGRhdGEuc3Vic2NyaXB0aW9uRW5kRGF0ZSkgPCBEYXRlLm5vdygpKSB7XFxuICAgICAgICAgIGF3YWl0IHVwZGF0ZURvYyhkb2MoZGIsICd1c2VycycsIHNhdmVkSWQpLCB7IGlzU3Vic2NyaWJlZDogZmFsc2UsIHN1YnNjcmlwdGlvbkVuZERhdGU6IDAgfSk7XFxuICAgICAgICB9XFxuICAgICAgfSBlbHNlIHtcXG4gICAgICAgIGNvbnN0IGxpbmtLZXkgPSBcXFwiR0stXFxcIiArIE1hdGgucmFuZG9tKCkudG9TdHJpbmcoMzYpLnN1YnN0cmluZygyLCAxMCkudG9VcHBlckNhc2UoKTtcXG4gICAgICAgIGNvbnN0IG5ld1VzZXIgPSB7IGlkOiBzYXZlZElkLCBuYW1lOiAn2LnZhdmE2KfZgiDYrNiv2YrYrycsIHBob3RvVXJsOiBMT0dPX1VSTCwgaXNTdWJzY3JpYmVkOiBmYWxzZSwgY3JlYXRlZEF0OiBEYXRlLm5vdygpLCBkaXNtaXNzZWROb3RpZmljYXRpb25zOiBbXSwgbGlua0tleSB9O1xcbiAgICAgICAgc2V0VXNlcihuZXdVc2VyIGFzIGFueSk7XFxuICAgICAgICBhd2FpdCBzZXREb2MoZG9jKGRiLCAndXNlcnMnLCBzYXZlZElkKSwgbmV3VXNlcik7XFxuICAgICAgfVxcbiAgICAgIHNldExvYWRpbmcoZmFsc2UpO1xcbiAgICB9KTtcXG5cXG4gICAgY29uc3QgdW5zdWJTZXR0aW5ncyA9IG9uU25hcHNob3QoZG9jKGRiLCAnc2V0dGluZ3MnLCAnYWRtaW4nKSwgKHNuYXApID0+IHtcXG4gICAgICBpZiAoc25hcC5leGlzdHMoKSkge1xcbiAgICAgICAgc2V0QWRtaW5OYW1lKHNuYXAuZGF0YSgpLm5hbWUpO1xcbiAgICAgIH1cXG4gICAgfSk7XFxuXFxuICAgIG9uU25hcHNob3QocXVlcnkoY29sbGVjdGlvbihkYiwgJ3ZpZGVvcycpLCBvcmRlckJ5KCdjcmVhdGVkQXQnLCAnZGVzYycpKSwgcyA9PiBzZXRWaWRlb3Mocy5kb2NzLm1hcChkID0+ICh7aWQ6ZC5pZCwgLi4uZC5kYXRhKCl9IGFzIGFueSkpKSk7XFxuICAgIG9uU25hcHNob3QocXVlcnkoY29sbGVjdGlvbihkYiwgJ2Jvb2tzJyksIG9yZGVyQnkoJ2NyZWF0ZWRBdCcsICdkZXNjJykpLCBzID0+IHNldEJvb2tzKHMuZG9jcy5tYXAoZCA9PiAoe2lkOmQuaWQsIC4uLmQuZGF0YSgpfSBhcyBhbnkpKSkpO1xcbiAgICBvblNuYXBzaG90KHF1ZXJ5KGNvbGxlY3Rpb24oZGIsICdzZWFzb25zJyksIG9yZGVyQnkoJ2NyZWF0ZWRBdCcsICdkZXNjJykpLCBzID0+IHNldFNlYXNvbnMocy5kb2NzLm1hcChkID0+ICh7aWQ6ZC5pZCwgLi4uZC5kYXRhKCl9IGFzIGFueSkpKSk7XFxuICAgIG9uU25hcHNob3QoY29sbGVjdGlvbihkYiwgJ3N1YnNjcmlwdGlvbl9wbGFucycpLCBzID0+IHNldFBsYW5zKHMuZG9jcy5tYXAoZCA9PiAoe2lkOmQuaWQsIC4uLmQuZGF0YSgpfSBhcyBhbnkpKSkpO1xcbiAgICBvblNuYXBzaG90KHF1ZXJ5KGNvbGxlY3Rpb24oZGIsICdub3RpZmljYXRpb25zJyksIG9yZGVyQnkoJ3RpbWVzdGFtcCcsICdkZXNjJykpLCBzID0+IHNldE5vdGlmaWNhdGlvbnMocy5kb2NzLm1hcChkID0+ICh7aWQ6ZC5pZCwgLi4uZC5kYXRhKCl9IGFzIGFueSkpKSk7XFxuICAgIG9uU25hcHNob3QocXVlcnkoY29sbGVjdGlvbihkYiwgJ3Bvc3RzJyksIG9yZGVyQnkoJ3RpbWVzdGFtcCcsICdkZXNjJykpLCBzID0+IHNldFBvc3RzKHMuZG9jcy5tYXAoZCA9PiAoe2lkOmQuaWQsIC4uLmQuZGF0YSgpfSBhcyBhbnkpKSkpO1xcblxcbiAgICByZXR1cm4gKCkgPT4geyB1bnN1YlVzZXIoKTsgdW5zdWJTZXR0aW5ncygpOyB9O1xcbiAgfSwgW2FkbWluTmFtZV0pO1xcblxcbiAgdXNlRWZmZWN0KCgpID0+IHtcXG4gICAgbGV0IGludGVydmFsOiBhbnk7XFxuICAgIGlmICh1c2VyPy5pc1N1YnNjcmliZWQgJiYgdHlwZW9mIHVzZXI/LnN1YnNjcmlwdGlvbkVuZERhdGUgPT09ICdudW1iZXInICYmIHVzZXIuc3Vic2NyaXB0aW9uRW5kRGF0ZSA+IDApIHtcXG4gICAgICBpbnRlcnZhbCA9IHNldEludGVydmFsKCgpID0+IHtcXG4gICAgICAgIGNvbnN0IGRpZmYgPSBOdW1iZXIodXNlci5zdWJzY3JpcHRpb25FbmREYXRlKSAtIERhdGUubm93KCk7XFxuICAgICAgICBpZiAoZGlmZiA8PSAwKSB7IFxcbiAgICAgICAgICBzZXRSZW1haW5pbmdNcygwKTsgXFxuICAgICAgICAgIGlmIChpbnRlcnZhbCkgY2xlYXJJbnRlcnZhbChpbnRlcnZhbCk7IFxcbiAgICAgICAgfSBlbHNlIHsgXFxuICAgICAgICAgIHNldFJlbWFpbmluZ01zKGRpZmYpOyBcXG4gICAgICAgIH1cXG4gICAgICB9LCAxMDAwKTtcXG4gICAgfSBlbHNlIHsgXFxuICAgICAgc2V0UmVtYWluaW5nTXMoMCk7IFxcbiAgICB9XFxuICAgIHJldHVybiAoKSA9PiB7IGlmIChpbnRlcnZhbCkgY2xlYXJJbnRlcnZhbChpbnRlcnZhbCk7IH07XFxuICB9LCBbdXNlcl0pO1xcblxcbiAgcmV0dXJuIChcXG4gICAgPEFwcENvbnRleHQuUHJvdmlkZXIgdmFsdWU9e3sgXFxuICAgICAgdXNlciwgdmlkZW9zLCBib29rcywgc2Vhc29ucywgcGxhbnMsIG5vdGlmaWNhdGlvbnMsIGN1cnJlbnRWaWV3LCBzZXRWaWV3OiBzZXRDdXJyZW50VmlldywgXFxuICAgICAgaXNBZG1pbiwgbG9hZGluZywgdDogKHRyYW5zbGF0aW9ucyBhcyBhbnkpW2xhbmd1YWdlXSwgc2VsZWN0ZWRNZWRpYSwgc2V0U2VsZWN0ZWRNZWRpYSxcXG4gICAgICBzZWxlY3RlZFNlYXNvbiwgc2V0U2VsZWN0ZWRTZWFzb24sXFxuICAgICAgbGFuZ3VhZ2UsIHNldExhbmd1YWdlLCByZW1haW5pbmdNcywgc2hvd0xvZ2luLCBzZXRTaG93TG9naW4sIGlzTG9nZ2VkLCBzZXRJc0xvZ2dlZCwgXFxuICAgICAgcG9zdHMsIGlzTWVudU9wZW4sIHNldElzTWVudU9wZW4sIGNvb2tpZUFjY2VwdGVkLCBzZXRDb29raWVBY2NlcHRlZCwgbG9naW5XaXRoTGlua0tleSxcXG4gICAgICBzZWFyY2hRdWVyeSwgc2V0U2VhcmNoUXVlcnksIGFkbWluTmFtZVxcbiAgICB9fT5cXG4gICAgICB7Y2hpbGRyZW59XFxuICAgIDwvQXBwQ29udGV4dC5Qcm92aWRlcj5cXG4gICk7XFxufTtcXG5cXG5jb25zdCBZb3VyQWNjb3VudCA9ICgpID0+IHtcXG4gIGNvbnN0IHsgdCwgdXNlciwgaXNBZG1pbiwgcmVtYWluaW5nTXMgfSA9IHVzZUNvbnRleHQoQXBwQ29udGV4dCk7XFxuICBjb25zdCBbY29waWVkLCBzZXRDb3BpZWRdID0gdXNlU3RhdGUoZmFsc2UpO1xcblxcbiAgY29uc3QgY29weVRvQ2xpcGJvYXJkID0gKCkgPT4ge1xcbiAgICBuYXZpZ2F0b3IuY2xpcGJvYXJkLndyaXRlVGV4dCh1c2VyPy5saW5rS2V5IHx8IFxcXCJcXFwiKTtcXG4gICAgc2V0Q29waWVkKHRydWUpO1xcbiAgICBzZXRUaW1lb3V0KCgpID0+IHNldENvcGllZChmYWxzZSksIDIwMDApO1xcbiAgfTtcXG5cXG4gIGNvbnN0IGZvcm1hdFRpbWUgPSAobXM6IG51bWJlcikgPT4ge1xcbiAgICBjb25zdCBzID0gTWF0aC5mbG9vcihtcyAvIDEwMDApO1xcbiAgICBjb25zdCBkID0gTWF0aC5mbG9vcihzIC8gODY0MDApO1xcbiAgICBjb25zdCBoID0gTWF0aC5mbG9vcigocyAlIDg2NDAwKSAvIDM2MDApO1xcbiAgICBjb25zdCBtID0gTWF0aC5mbG9vcigocyAlIDM2MDApIC8gNjApO1xcbiAgICBjb25zdCBzZWMgPSBzICUgNjA7XFxuICAgIHJldHVybiBgJHtkfSR7dC5kYXlzfSAke2h9OiR7bX06JHtzZWN9YDtcXG4gIH07XFxuXFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctMnhsIG14LWF1dG8gc3BhY2UteS04IGFuaW1hdGUtZmFkZS1pbiBwYi0yMCBweC00XFxcIj5cXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwidGV4dC1jZW50ZXIgc3BhY2UteS02XFxcIj5cXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJyZWxhdGl2ZSBpbmxpbmUtYmxvY2tcXFwiPlxcbiAgICAgICAgICA8aW1nIHNyYz17dXNlcj8ucGhvdG9VcmwgfHwgTE9HT19VUkx9IGNsYXNzTmFtZT1cXFwidy0zMiBoLTMyIHNtOnctNDggc206aC00OCByb3VuZGVkLVsycmVtXSBzbTpyb3VuZGVkLVszcmVtXSBib3JkZXItNCBib3JkZXItcmVkLTYwMCBzaGFkb3ctMnhsIG9iamVjdC1jb3ZlciBteC1hdXRvXFxcIiAvPlxcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgLWJvdHRvbS0yIC1yaWdodC0yIGJnLXJlZC02MDAgdGV4dC13aGl0ZSBwLTIgcm91bmRlZC14bCBzaGFkb3ctbGdcXFwiPlxcbiAgICAgICAgICAgIDxTaGllbGRDaGVjayBzaXplPXsyMH0gLz5cXG4gICAgICAgICAgPC9kaXY+XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTJcXFwiPlxcbiAgICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LTJ4bCBzbTp0ZXh0LTV4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgbG9nby10ZXh0LWdsb3dcXFwiPnt1c2VyPy5uYW1lfTwvaDI+XFxuICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1yZWQtNTAwIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVzdCB0ZXh0LXhzIHNtOnRleHQtc21cXFwiPntpc0FkbWluID8gdC5hZG1pblJhbmsgOiB0LnVzZXJSYW5rfTwvcD5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgIDwvZGl2PlxcblxcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdhcC00XFxcIj5cXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC02IHJvdW5kZWQtM3hsIHNwYWNlLXktNFxcXCI+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1jZW50ZXJcXFwiPlxcbiAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XVxcXCI+e3Quc3ViU3RhdHVzfTwvc3Bhbj5cXG4gICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9e2BweC0zIHB5LTEgcm91bmRlZC1mdWxsIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlICR7dXNlcj8uaXNTdWJzY3JpYmVkID8gJ2JnLWdyZWVuLTYwMC8yMCB0ZXh0LWdyZWVuLTUwMCcgOiAnYmctcmVkLTYwMC8yMCB0ZXh0LXJlZC01MDAnfWB9PlxcbiAgICAgICAgICAgICAge3VzZXI/LmlzU3Vic2NyaWJlZCA/IHQuYWN0aXZlIDogdC5leHBpcmVkfVxcbiAgICAgICAgICAgIDwvc3Bhbj5cXG4gICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgIHt1c2VyPy5pc1N1YnNjcmliZWQgJiYgKFxcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTJcXFwiPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXgganVzdGlmeS1iZXR3ZWVuIGl0ZW1zLWNlbnRlclxcXCI+XFxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XVxcXCI+e3Quc3ViVHlwZX08L3NwYW4+XFxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC13aGl0ZSBmb250LWJsYWNrIHRleHQtc21cXFwiPnt1c2VyLnN1YnNjcmlwdGlvblR5cGV9PC9zcGFuPlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBqdXN0aWZ5LWJldHdlZW4gaXRlbXMtY2VudGVyXFxcIj5cXG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVxcXCJ0ZXh0LWdyYXktNTAwIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtWzEwcHhdXFxcIj57dC50aW1lTGVmdH08L3NwYW4+XFxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC13aGl0ZSBmb250LW1vbm8gdGV4dC1zbVxcXCI+e3JlbWFpbmluZ01zID4gMCA/IGZvcm1hdFRpbWUocmVtYWluaW5nTXMpIDogXFxcIjAwOjAwOjAwXFxcIn08L3NwYW4+XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgKX1cXG4gICAgICAgIDwvZGl2PlxcblxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTYgcm91bmRlZC0zeGwgc3BhY2UteS00XFxcIj5cXG4gICAgICAgICAgPGxhYmVsIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XSBibG9ja1xcXCI+e3QubGlua0tleX08L2xhYmVsPlxcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMlxcXCI+XFxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXgtMSBiZy1ibGFjay80MCBib3JkZXIgYm9yZGVyLXdoaXRlLzUgcC00IHJvdW5kZWQteGwgdGV4dC13aGl0ZSBmb250LW1vbm8gdGV4dC14cyBzbTp0ZXh0LXNtIGJyZWFrLWFsbCBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlclxcXCI+XFxuICAgICAgICAgICAgICB7dXNlcj8ubGlua0tleX1cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e2NvcHlUb0NsaXBib2FyZH0gY2xhc3NOYW1lPVxcXCJiZy1yZWQtNjAwIHRleHQtd2hpdGUgcHgtNCByb3VuZGVkLXhsIGhvdmVyOmJnLXJlZC03MDAgdHJhbnNpdGlvbi1hbGwgYWN0aXZlOnNjYWxlLTk1XFxcIj5cXG4gICAgICAgICAgICAgIHtjb3BpZWQgPyA8U2hpZWxkQ2hlY2sgc2l6ZT17MTh9IC8+IDogPEV4dGVybmFsTGluayBzaXplPXsxOH0gLz59XFxuICAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtWzlweF0gdGV4dC1ncmF5LTYwMCBmb250LW1lZGl1bSB0ZXh0LWNlbnRlciBsZWFkaW5nLXJlbGF4ZWRcXFwiPlxcbiAgICAgICAgICAgIHt0LmRpciA9PT0gJ3J0bCcgXFxuICAgICAgICAgICAgICA/IFxcXCLYp9iz2KrYrtiv2YUg2YfYsNinINin2YTZhdmB2KrYp9itINmE2YTYr9iu2YjZhCDYpdmE2Ykg2K3Ys9in2KjZgyDZhdmGINij2Yog2KzZh9in2LIg2KLYrtixLiDYrdin2YHYuCDYudmE2YrZhyDYs9ix2KfZiyFcXFwiIFxcbiAgICAgICAgICAgICAgOiBcXFwiVXNlIHRoaXMga2V5IHRvIGFjY2VzcyB5b3VyIGFjY291bnQgZnJvbSBhbnkgb3RoZXIgZGV2aWNlLiBLZWVwIGl0IHNlY3JldCFcXFwifVxcbiAgICAgICAgICA8L3A+XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICA8L2Rpdj5cXG4gICAgPC9kaXY+XFxuICApO1xcbn07XFxuXFxuY29uc3QgRmlsZUlucHV0ID0gKHsgbGFiZWwsIG9uVmFsdWVDaGFuZ2UsIHBsYWNlaG9sZGVyLCB2YWx1ZSB9OiB7IGxhYmVsOiBzdHJpbmcsIG9uVmFsdWVDaGFuZ2U6ICh2YWw6IHN0cmluZykgPT4gdm9pZCwgcGxhY2Vob2xkZXI6IHN0cmluZywgdmFsdWU/OiBzdHJpbmcgfSkgPT4ge1xcbiAgY29uc3QgW21vZGUsIHNldE1vZGVdID0gdXNlU3RhdGU8J3VybCcgfCAnZGV2aWNlJz4oJ3VybCcpO1xcbiAgY29uc3QgZmlsZVJlZiA9IHVzZVJlZjxIVE1MSW5wdXRFbGVtZW50PihudWxsKTtcXG4gIGNvbnN0IGZpbGVUb0Jhc2U2NCA9IHVzZUZpbGVUb0Jhc2U2NCgpO1xcblxcbiAgY29uc3QgaGFuZGxlRGV2aWNlID0gYXN5bmMgKGU6IFJlYWN0LkNoYW5nZUV2ZW50PEhUTUxJbnB1dEVsZW1lbnQ+KSA9PiB7XFxuICAgIGNvbnN0IGZpbGUgPSBlLnRhcmdldC5maWxlcz8uWzBdO1xcbiAgICBpZiAoZmlsZSkge1xcbiAgICAgIGNvbnN0IGI2NCA9IGF3YWl0IGZpbGVUb0Jhc2U2NChmaWxlIGFzIEZpbGUpO1xcbiAgICAgIG9uVmFsdWVDaGFuZ2UoYjY0KTtcXG4gICAgfVxcbiAgfTtcXG5cXG4gIHJldHVybiAoXFxuICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTJcXFwiPlxcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1jZW50ZXIgcHgtMVxcXCI+XFxuICAgICAgICA8bGFiZWwgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhzIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtZ3JheS01MDBcXFwiPntsYWJlbH08L2xhYmVsPlxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZ2FwLTJcXFwiPlxcbiAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHNldE1vZGUoJ3VybCcpfSBjbGFzc05hbWU9e2BwLTEgcHgtMyByb3VuZGVkLWxnIHRleHQtWzlweF0gZm9udC1ibGFjayB1cHBlcmNhc2UgdHJhbnNpdGlvbi1hbGwgJHttb2RlID09PSAndXJsJyA/ICdiZy1yZWQtNjAwIHRleHQtd2hpdGUnIDogJ2JnLXdoaXRlLzUgdGV4dC1ncmF5LTYwMCd9YH0+PEdsb2JlMiBzaXplPXsxMn0gY2xhc3NOYW1lPVxcXCJpbmxpbmUgbXItMVxcXCIvPiBVUkw8L2J1dHRvbj5cXG4gICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXRNb2RlKCdkZXZpY2UnKX0gY2xhc3NOYW1lPXtgcC0xIHB4LTMgcm91bmRlZC1sZyB0ZXh0LVs5cHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYW5zaXRpb24tYWxsICR7bW9kZSA9PT0gJ2RldmljZScgPyAnYmctcmVkLTYwMCB0ZXh0LXdoaXRlJyA6ICdiZy13aGl0ZS81IHRleHQtZ3JheS02MDAnfWB9PjxIYXJkRHJpdmUgc2l6ZT17MTJ9IGNsYXNzTmFtZT1cXFwiaW5saW5lIG1yLTFcXFwiLz4gRGV2aWNlPC9idXR0b24+XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICA8L2Rpdj5cXG4gICAgICB7bW9kZSA9PT0gJ3VybCcgPyAoXFxuICAgICAgICA8aW5wdXQgdmFsdWU9e3ZhbHVlfSBwbGFjZWhvbGRlcj17cGxhY2Vob2xkZXJ9IG9uQ2hhbmdlPXtlID0+IG9uVmFsdWVDaGFuZ2UoZS50YXJnZXQudmFsdWUpfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQteGwgdGV4dC13aGl0ZSBvdXRsaW5lLW5vbmUgZm9jdXM6Ym9yZGVyLXJlZC02MDAgdHJhbnNpdGlvbi1hbGwgdGV4dC14c1xcXCIgLz5cXG4gICAgICApIDogKFxcbiAgICAgICAgPGRpdiBvbkNsaWNrPXsoKSA9PiBmaWxlUmVmLmN1cnJlbnQ/LmNsaWNrKCl9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGJnLXdoaXRlLzUgYm9yZGVyLTIgYm9yZGVyLWRhc2hlZCBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQteGwgdGV4dC1jZW50ZXIgY3Vyc29yLXBvaW50ZXIgaG92ZXI6Ym9yZGVyLXJlZC02MDAvNTAgdHJhbnNpdGlvbi1hbGwgdGV4dC1ncmF5LTUwMCB0ZXh0LVsxMHB4XVxcXCI+XFxuICAgICAgICAgIHt2YWx1ZSA/IFxcXCLYqtmFINin2K7YqtmK2KfYsSDZhdmE2YFcXFwiIDogXFxcIkNsaWNrIHRvIFVwbG9hZCBGcm9tIERldmljZVxcXCJ9XFxuICAgICAgICAgIDxpbnB1dCB0eXBlPVxcXCJmaWxlXFxcIiByZWY9e2ZpbGVSZWZ9IGNsYXNzTmFtZT1cXFwiaGlkZGVuXFxcIiBvbkNoYW5nZT17aGFuZGxlRGV2aWNlfSAvPlxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgKX1cXG4gICAgPC9kaXY+XFxuICApO1xcbn07XFxuXFxuY29uc3QgQWRtaW5QYW5lbCA9ICgpID0+IHtcXG4gIGNvbnN0IHsgdCwgdmlkZW9zLCBib29rcywgcGxhbnMsIGlzQWRtaW4sIHBvc3RzLCBub3RpZmljYXRpb25zLCBzZWFzb25zLCBhZG1pbk5hbWUgfSA9IHVzZUNvbnRleHQoQXBwQ29udGV4dCk7XFxuICBjb25zdCBbdGFiLCBzZXRUYWJdID0gdXNlU3RhdGU8J3JlcXVlc3RzJyB8ICdjb250ZW50JyB8ICdwbGFucycgfCAndXNlcnMnIHwgJ3Bvc3RzJyB8ICdjb21tZW50cycgfCAnbm90aWZzJyB8ICdzZWFzb25zJyB8ICdzZXR0aW5ncyc+KCdyZXF1ZXN0cycpO1xcbiAgY29uc3QgW3JlcXMsIHNldFJlcXNdID0gdXNlU3RhdGU8YW55W10+KFtdKTtcXG4gIGNvbnN0IFt1c2Vycywgc2V0VXNlcnNdID0gdXNlU3RhdGU8YW55W10+KFtdKTtcXG4gIGNvbnN0IGZpbGVUb0Jhc2U2NCA9IHVzZUZpbGVUb0Jhc2U2NCgpO1xcbiAgXFxuICBjb25zdCBbZWRpdGluZ1Bvc3RJZCwgc2V0RWRpdGluZ1Bvc3RJZF0gPSB1c2VTdGF0ZTxzdHJpbmcgfCBudWxsPihudWxsKTtcXG4gIGNvbnN0IFtuZXdQb3N0LCBzZXROZXdQb3N0XSA9IHVzZVN0YXRlPHt0aXRsZTogc3RyaW5nLCBjb250ZW50OiBzdHJpbmcsIGltYWdlczogc3RyaW5nW10sIHNvdXJjZVVybDogc3RyaW5nfT4oeyB0aXRsZTogXFxcIlxcXCIsIGNvbnRlbnQ6IFxcXCJcXFwiLCBpbWFnZXM6IFtdLCBzb3VyY2VVcmw6IFxcXCJcXFwiIH0pO1xcbiAgY29uc3QgW2VkaXRpbmdWaWRJZCwgc2V0RWRpdGluZ1ZpZElkXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xcbiAgY29uc3QgW25ld1ZpZCwgc2V0TmV3VmlkXSA9IHVzZVN0YXRlKHsgdGl0bGU6IFxcXCJcXFwiLCBkZXNjcmlwdGlvbjogXFxcIlxcXCIsIHRodW1ibmFpbFVybDogXFxcIlxcXCIsIHZpZGVvVXJsOiBcXFwiXFxcIiwgc291cmNlVXJsOiBcXFwiXFxcIiwgY2F0ZWdvcnk6ICdvcGVuJyBhcyBDYXRlZ29yeSwgYWxsb3dEb3dubG9hZDogZmFsc2UgfSk7XFxuICBjb25zdCBbZWRpdGluZ0Jvb2tJZCwgc2V0RWRpdGluZ0Jvb2tJZF0gPSB1c2VTdGF0ZTxzdHJpbmcgfCBudWxsPihudWxsKTtcXG4gIGNvbnN0IFtuZXdCb29rLCBzZXROZXdCb29rXSA9IHVzZVN0YXRlKHsgdGl0bGU6IFxcXCJcXFwiLCBkZXNjcmlwdGlvbjogXFxcIlxcXCIsIHRodW1ibmFpbFVybDogXFxcIlxcXCIsIGJvb2tVcmw6IFxcXCJcXFwiLCBzb3VyY2VVcmw6IFxcXCJcXFwiLCBjYXRlZ29yeTogJ29wZW4nIGFzIENhdGVnb3J5LCBhbGxvd0Rvd25sb2FkOiBmYWxzZSB9KTtcXG4gIGNvbnN0IFtlZGl0aW5nUGxhbklkLCBzZXRFZGl0aW5nUGxhbklkXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xcbiAgY29uc3QgW25ld1BsYW4sIHNldE5ld1BsYW5dID0gdXNlU3RhdGUoeyBuYW1lOiBcXFwiXFxcIiwgcHJpY2U6IDAsIHdoYXRzYXBwOiBcXFwiXFxcIiwgZHVyYXRpb246IDMwLCB1bml0OiAnZGF5cycgYXMgRHVyYXRpb25Vbml0IH0pO1xcbiAgY29uc3QgW2VkaXRpbmdTZWFzb25JZCwgc2V0RWRpdGluZ1NlYXNvbklkXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xcbiAgY29uc3QgW25ld1NlYXNvbiwgc2V0TmV3U2Vhc29uXSA9IHVzZVN0YXRlKHsgdGl0bGU6IFxcXCJcXFwiLCBkZXNjcmlwdGlvbjogXFxcIlxcXCIsIHRodW1ibmFpbFVybDogXFxcIlxcXCIsIGNhdGVnb3J5OiAnb3BlbicgYXMgQ2F0ZWdvcnksIHZpZGVvSWRzOiBbXSBhcyBzdHJpbmdbXSB9KTtcXG4gIGNvbnN0IFthbGxDb21tZW50cywgc2V0QWxsQ29tbWVudHNdID0gdXNlU3RhdGU8YW55W10+KFtdKTtcXG4gIGNvbnN0IFtuZXdBZG1pbk5hbWUsIHNldE5ld0FkbWluTmFtZV0gPSB1c2VTdGF0ZShhZG1pbk5hbWUpO1xcblxcbiAgdXNlRWZmZWN0KCgpID0+IHtcXG4gICAgc2V0TmV3QWRtaW5OYW1lKGFkbWluTmFtZSk7XFxuICB9LCBbYWRtaW5OYW1lXSk7XFxuXFxuICBjb25zdCBkb3dubG9hZFByb2plY3RGaWxlcyA9IGFzeW5jICgpID0+IHtcXG4gICAgY29uc3QgemlwID0gbmV3IEpTWmlwKCk7XFxuICAgIGNvbnN0IGZpbGVzID0gW1xcbiAgICAgICdBcHAudHN4JywgJ2ZpcmViYXNlLnRzJywgJ2luZGV4Lmh0bWwnLCAnaW5kZXgudHN4JywgJ21ldGFkYXRhLmpzb24nLCBcXG4gICAgICAncGFja2FnZS5qc29uJywgJ3RzY29uZmlnLmpzb24nLCAndHlwZXMudHMnLCAndml0ZS5jb25maWcudHMnLCAnLmdpdGlnbm9yZScsXFxuICAgICAgJ25ldGxpZnkudG9tbCcsICcubnZtcmMnXFxuICAgIF07XFxuICAgIFxcbiAgICBmb3IgKGNvbnN0IGZpbGUgb2YgZmlsZXMpIHtcXG4gICAgICB0cnkge1xcbiAgICAgICAgLy8gVXNlID9yYXcgdG8gZ2V0IHRoZSBvcmlnaW5hbCBzb3VyY2UgY29kZSBmcm9tIFZpdGUgZGV2IHNlcnZlclxcbiAgICAgICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBmZXRjaChgLyR7ZmlsZX0ke2ZpbGUubWF0Y2goL1xcXFwuKHRzeD98anN4P3xjc3MpJC8pID8gJz9yYXcnIDogJyd9YCk7XFxuICAgICAgICBpZiAocmVzcG9uc2Uub2spIHtcXG4gICAgICAgICAgbGV0IGNvbnRlbnQgPSBhd2FpdCByZXNwb25zZS50ZXh0KCk7XFxuICAgICAgICAgIC8vIElmIFZpdGUgd3JhcHBlZCBpdCBpbiBhIEpTIG1vZHVsZSAoaGFwcGVucyB3aXRoID9yYXcgc29tZXRpbWVzKSwgdW53cmFwIGl0XFxuICAgICAgICAgIGlmIChjb250ZW50LnN0YXJ0c1dpdGgoJ2V4cG9ydCBkZWZhdWx0IFxcXCInKSAmJiBjb250ZW50LmVuZHNXaXRoKCdcXFwiJykpIHtcXG4gICAgICAgICAgICBjb250ZW50ID0gSlNPTi5wYXJzZShjb250ZW50LnJlcGxhY2UoJ2V4cG9ydCBkZWZhdWx0ICcsICcnKS5yZXBsYWNlKC87JC8sICcnKSk7XFxuICAgICAgICAgIH1cXG4gICAgICAgICAgemlwLmZpbGUoZmlsZSwgY29udGVudCk7XFxuICAgICAgICB9XFxuICAgICAgfSBjYXRjaCAoZXJyKSB7XFxuICAgICAgICBjb25zb2xlLmVycm9yKGBGYWlsZWQgdG8gZmV0Y2ggJHtmaWxlfWAsIGVycik7XFxuICAgICAgfVxcbiAgICB9XFxuXFxuICAgIC8vIEFkZCBwdWJsaWMvX3JlZGlyZWN0c1xcbiAgICB6aXAuZmlsZSgncHVibGljL19yZWRpcmVjdHMnLCAnLyogL2luZGV4Lmh0bWwgMjAwJyk7XFxuICAgIFxcbiAgICBjb25zdCBjb250ZW50ID0gYXdhaXQgemlwLmdlbmVyYXRlQXN5bmMoeyB0eXBlOiAnYmxvYicgfSk7XFxuICAgIHNhdmVBcyhjb250ZW50LCAnYW5pbWU0Z2lhbnRfcHJvamVjdC56aXAnKTtcXG4gIH07XFxuXFxuICBjb25zdCBzYXZlU2V0dGluZ3MgPSBhc3luYyAoKSA9PiB7XFxuICAgIGlmICghbmV3QWRtaW5OYW1lKSByZXR1cm47XFxuICAgIGF3YWl0IHNldERvYyhkb2MoZGIsICdzZXR0aW5ncycsICdhZG1pbicpLCB7IG5hbWU6IG5ld0FkbWluTmFtZSB9KTtcXG4gICAgYWxlcnQodC5zYXZlU2V0dGluZ3MpO1xcbiAgfTtcXG5cXG4gIHVzZUVmZmVjdCgoKSA9PiB7XFxuICAgIGlmICghaXNBZG1pbikgcmV0dXJuO1xcbiAgICBvblNuYXBzaG90KHF1ZXJ5KGNvbGxlY3Rpb24oZGIsICdzdWJzY3JpcHRpb25fcmVxdWVzdHMnKSwgb3JkZXJCeSgndGltZXN0YW1wJywgJ2Rlc2MnKSksIHMgPT4gc2V0UmVxcyhzLmRvY3MubWFwKGQgPT4gKHtpZDpkLmlkLCAuLi5kLmRhdGEoKX0pKSkpO1xcbiAgICBvblNuYXBzaG90KGNvbGxlY3Rpb24oZGIsICd1c2VycycpLCBzID0+IHNldFVzZXJzKHMuZG9jcy5tYXAoZCA9PiAoe2lkOmQuaWQsIC4uLmQuZGF0YSgpfSkpKSk7XFxuICAgIG9uU25hcHNob3QocXVlcnkoY29sbGVjdGlvbihkYiwgJ2NvbW1lbnRzJyksIG9yZGVyQnkoJ3RpbWVzdGFtcCcsICdkZXNjJykpLCBzID0+IHNldEFsbENvbW1lbnRzKHMuZG9jcy5tYXAoZCA9PiAoe2lkOmQuaWQsIC4uLmQuZGF0YSgpfSkpKSk7XFxuICB9LCBbaXNBZG1pbl0pO1xcblxcbiAgY29uc3QgaGFuZGxlUG9zdEltYWdlcyA9IGFzeW5jIChlOiBSZWFjdC5DaGFuZ2VFdmVudDxIVE1MSW5wdXRFbGVtZW50PikgPT4ge1xcbiAgICBjb25zdCBmaWxlcyA9IEFycmF5LmZyb20oZS50YXJnZXQuZmlsZXMgfHwgW10pLnNsaWNlKDAsIDMwKTtcXG4gICAgY29uc3QgYjY0cyA9IGF3YWl0IFByb21pc2UuYWxsKGZpbGVzLm1hcChmID0+IGZpbGVUb0Jhc2U2NChmIGFzIEZpbGUpKSk7XFxuICAgIHNldE5ld1Bvc3QocCA9PiAoeyAuLi5wLCBpbWFnZXM6IFsuLi5wLmltYWdlcywgLi4uYjY0c10uc2xpY2UoMCwgMzApIH0pKTtcXG4gIH07XFxuXFxuICBjb25zdCBzYXZlUG9zdCA9IGFzeW5jICgpID0+IHtcXG4gICAgaWYgKCFuZXdQb3N0LnRpdGxlIHx8ICFuZXdQb3N0LmNvbnRlbnQpIHJldHVybjtcXG4gICAgaWYgKGVkaXRpbmdQb3N0SWQpIHtcXG4gICAgICBhd2FpdCB1cGRhdGVEb2MoZG9jKGRiLCAncG9zdHMnLCBlZGl0aW5nUG9zdElkKSwgeyAuLi5uZXdQb3N0IH0pO1xcbiAgICAgIHNldEVkaXRpbmdQb3N0SWQobnVsbCk7XFxuICAgIH0gZWxzZSB7XFxuICAgICAgYXdhaXQgYWRkRG9jKGNvbGxlY3Rpb24oZGIsICdwb3N0cycpLCB7IC4uLm5ld1Bvc3QsIHRpbWVzdGFtcDogRGF0ZS5ub3coKSwgYWRtaW5OYW1lOiB0LmFkbWluUmFuayB9KTtcXG4gICAgfVxcbiAgICBzZXROZXdQb3N0KHsgdGl0bGU6IFxcXCJcXFwiLCBjb250ZW50OiBcXFwiXFxcIiwgaW1hZ2VzOiBbXSwgc291cmNlVXJsOiBcXFwiXFxcIiB9KTtcXG4gICAgYWxlcnQoXFxcItiq2YUg2KfZhNit2YHYuCDYqNmG2KzYp9itIVxcXCIpO1xcbiAgfTtcXG5cXG4gIGNvbnN0IHNhdmVWaWRlbyA9IGFzeW5jICgpID0+IHtcXG4gICAgaWYgKCFuZXdWaWQudGl0bGUgfHwgIW5ld1ZpZC52aWRlb1VybCkgcmV0dXJuO1xcbiAgICBpZiAoZWRpdGluZ1ZpZElkKSB7XFxuICAgICAgYXdhaXQgdXBkYXRlRG9jKGRvYyhkYiwgJ3ZpZGVvcycsIGVkaXRpbmdWaWRJZCksIHsgLi4ubmV3VmlkIH0pO1xcbiAgICAgIHNldEVkaXRpbmdWaWRJZChudWxsKTtcXG4gICAgfSBlbHNlIHtcXG4gICAgICBhd2FpdCBhZGREb2MoY29sbGVjdGlvbihkYiwgJ3ZpZGVvcycpLCB7IC4uLm5ld1ZpZCwgY3JlYXRlZEF0OiBEYXRlLm5vdygpIH0pO1xcbiAgICB9XFxuICAgIHNldE5ld1ZpZCh7IHRpdGxlOiBcXFwiXFxcIiwgZGVzY3JpcHRpb246IFxcXCJcXFwiLCB0aHVtYm5haWxVcmw6IFxcXCJcXFwiLCB2aWRlb1VybDogXFxcIlxcXCIsIHNvdXJjZVVybDogXFxcIlxcXCIsIGNhdGVnb3J5OiAnb3BlbicgfSk7XFxuICAgIGFsZXJ0KFxcXCLYqtmFINin2YTYrdmB2LghXFxcIik7XFxuICB9O1xcblxcbiAgY29uc3Qgc2F2ZUJvb2sgPSBhc3luYyAoKSA9PiB7XFxuICAgIGlmICghbmV3Qm9vay50aXRsZSB8fCAhbmV3Qm9vay5ib29rVXJsKSByZXR1cm47XFxuICAgIGlmIChlZGl0aW5nQm9va0lkKSB7XFxuICAgICAgYXdhaXQgdXBkYXRlRG9jKGRvYyhkYiwgJ2Jvb2tzJywgZWRpdGluZ0Jvb2tJZCksIHsgLi4ubmV3Qm9vayB9KTtcXG4gICAgICBzZXRFZGl0aW5nQm9va0lkKG51bGwpO1xcbiAgICB9IGVsc2Uge1xcbiAgICAgIGF3YWl0IGFkZERvYyhjb2xsZWN0aW9uKGRiLCAnYm9va3MnKSwgeyAuLi5uZXdCb29rLCBjcmVhdGVkQXQ6IERhdGUubm93KCkgfSk7XFxuICAgIH1cXG4gICAgc2V0TmV3Qm9vayh7IHRpdGxlOiBcXFwiXFxcIiwgZGVzY3JpcHRpb246IFxcXCJcXFwiLCB0aHVtYm5haWxVcmw6IFxcXCJcXFwiLCBib29rVXJsOiBcXFwiXFxcIiwgc291cmNlVXJsOiBcXFwiXFxcIiwgY2F0ZWdvcnk6ICdvcGVuJyB9KTtcXG4gICAgYWxlcnQoXFxcItiq2YUg2KfZhNit2YHYuCFcXFwiKTtcXG4gIH07XFxuXFxuICBjb25zdCBzYXZlUGxhbiA9IGFzeW5jICgpID0+IHtcXG4gICAgaWYgKCFuZXdQbGFuLm5hbWUgfHwgIW5ld1BsYW4ucHJpY2UpIHJldHVybjtcXG4gICAgaWYgKGVkaXRpbmdQbGFuSWQpIHtcXG4gICAgICBhd2FpdCB1cGRhdGVEb2MoZG9jKGRiLCAnc3Vic2NyaXB0aW9uX3BsYW5zJywgZWRpdGluZ1BsYW5JZCksIHsgLi4ubmV3UGxhbiB9KTtcXG4gICAgICBzZXRFZGl0aW5nUGxhbklkKG51bGwpO1xcbiAgICB9IGVsc2Uge1xcbiAgICAgIGF3YWl0IGFkZERvYyhjb2xsZWN0aW9uKGRiLCAnc3Vic2NyaXB0aW9uX3BsYW5zJyksIHsgLi4ubmV3UGxhbiwgY3JlYXRlZEF0OiBEYXRlLm5vdygpIH0pO1xcbiAgICB9XFxuICAgIHNldE5ld1BsYW4oeyBuYW1lOiBcXFwiXFxcIiwgcHJpY2U6IDAsIHdoYXRzYXBwOiBcXFwiXFxcIiwgZHVyYXRpb246IDMwLCB1bml0OiAnZGF5cycgfSk7XFxuICAgIGFsZXJ0KFxcXCLYqtmFINin2YTYrdmB2LghXFxcIik7XFxuICB9O1xcblxcbiAgY29uc3Qgc2F2ZVNlYXNvbiA9IGFzeW5jICgpID0+IHtcXG4gICAgaWYgKCFuZXdTZWFzb24udGl0bGUgfHwgIW5ld1NlYXNvbi50aHVtYm5haWxVcmwpIHJldHVybjtcXG4gICAgaWYgKGVkaXRpbmdTZWFzb25JZCkge1xcbiAgICAgIGF3YWl0IHVwZGF0ZURvYyhkb2MoZGIsICdzZWFzb25zJywgZWRpdGluZ1NlYXNvbklkKSwgeyAuLi5uZXdTZWFzb24gfSk7XFxuICAgICAgc2V0RWRpdGluZ1NlYXNvbklkKG51bGwpO1xcbiAgICB9IGVsc2Uge1xcbiAgICAgIGF3YWl0IGFkZERvYyhjb2xsZWN0aW9uKGRiLCAnc2Vhc29ucycpLCB7IC4uLm5ld1NlYXNvbiwgY3JlYXRlZEF0OiBEYXRlLm5vdygpIH0pO1xcbiAgICB9XFxuICAgIHNldE5ld1NlYXNvbih7IHRpdGxlOiBcXFwiXFxcIiwgZGVzY3JpcHRpb246IFxcXCJcXFwiLCB0aHVtYm5haWxVcmw6IFxcXCJcXFwiLCBjYXRlZ29yeTogJ29wZW4nLCB2aWRlb0lkczogW10gfSk7XFxuICAgIGFsZXJ0KFxcXCLYqtmFINit2YHYuCDYp9mE2YXZiNiz2YUhXFxcIik7XFxuICB9O1xcblxcbiAgY29uc3QgYXBwcm92ZVVzZXIgPSBhc3luYyAocmVxOiBhbnkpID0+IHtcXG4gICAgY29uc3QgcGxhbiA9IHBsYW5zLmZpbmQoKHA6IGFueSkgPT4gcC5uYW1lID09PSByZXEucGxhblR5cGUpO1xcbiAgICBpZiAoIXBsYW4pIHJldHVybjtcXG4gICAgbGV0IGVuZCA9IERhdGUubm93KCk7XFxuICAgIGNvbnN0IG11bHQgPSBwbGFuLnVuaXQgPT09ICdtb250aHMnID8gMjU5MjAwMDAwMCA6IHBsYW4udW5pdCA9PT0gJ2RheXMnID8gODY0MDAwMDAgOiBwbGFuLnVuaXQgPT09ICdob3VycycgPyAzNjAwMDAwIDogNjAwMDA7XFxuICAgIGVuZCArPSBwbGFuLmR1cmF0aW9uICogbXVsdDtcXG4gICAgYXdhaXQgdXBkYXRlRG9jKGRvYyhkYiwgJ3VzZXJzJywgcmVxLnVzZXJJZCksIHsgaXNTdWJzY3JpYmVkOiB0cnVlLCBzdWJzY3JpcHRpb25UeXBlOiBwbGFuLm5hbWUsIHN1YnNjcmlwdGlvbkVuZERhdGU6IGVuZCB9KTtcXG4gICAgYXdhaXQgZGVsZXRlRG9jKGRvYyhkYiwgJ3N1YnNjcmlwdGlvbl9yZXF1ZXN0cycsIHJlcS5pZCkpO1xcbiAgICBhd2FpdCBhZGREb2MoY29sbGVjdGlvbihkYiwgJ25vdGlmaWNhdGlvbnMnKSwgeyB0aXRsZTogXFxcItiq2YHYudmK2YQg2KfZhNi52YXZhNin2YIhXFxcIiwgbWVzc2FnZTogYNiq2YUg2KrZgdi52YrZhCDYqNin2YLYqSAke3BsYW4ubmFtZX0g2KjZhtis2KfYrS4g2KfYs9iq2YXYqti5INmK2Kcg2KjYt9mEIWAsIHRhcmdldElkOiBcXFwiaG9tZVxcXCIsIHRhcmdldFR5cGU6IFxcXCJwb3N0XFxcIiwgdGltZXN0YW1wOiBEYXRlLm5vdygpIH0pO1xcbiAgfTtcXG5cXG4gIGlmICghaXNBZG1pbikgcmV0dXJuIDxkaXYgY2xhc3NOYW1lPVxcXCJoLTYwIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIGZvbnQtYmxhY2sgdGV4dC1yZWQtNjAwIHVwcGVyY2FzZSB0cmFja2luZy13aWRlc3QgYW5pbWF0ZS1zaGFrZVxcXCI+R29kIE1vZGUgUmVxdWlyZWQ8L2Rpdj47XFxuXFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctN3hsIG14LWF1dG8gc3BhY2UteS0xMiBwYi0zMiBwdC00IHB4LTIgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBncmlkLWNvbHMtMyBzbTpncmlkLWNvbHMtNCBtZDpncmlkLWNvbHMtOSBnYXAtMlxcXCI+XFxuICAgICAgICB7KFsncmVxdWVzdHMnLCAnY29udGVudCcsICdzZWFzb25zJywgJ3BsYW5zJywgJ3Bvc3RzJywgJ3VzZXJzJywgJ2NvbW1lbnRzJywgJ25vdGlmcycsICdzZXR0aW5ncyddIGFzIGNvbnN0KS5tYXAoayA9PiAoXFxuICAgICAgICAgIDxidXR0b24ga2V5PXtrfSBvbkNsaWNrPXsoKSA9PiBzZXRUYWIoayl9IGNsYXNzTmFtZT17YHB5LTMgcHgtMSByb3VuZGVkLXhsIGZvbnQtYmxhY2sgdGV4dC1bOXB4XSB1cHBlcmNhc2UgdHJhbnNpdGlvbi1hbGwgZHVyYXRpb24tMzAwIGJvcmRlciBib3JkZXItd2hpdGUvMTAgJHt0YWIgPT09IGsgPyAnYmctcmVkLTYwMCB0ZXh0LXdoaXRlIHNoYWRvdy1sZyBib3JkZXItcmVkLTUwMCBzY2FsZS0xMDUnIDogJ2JnLWJsYWNrLzIwIHRleHQtZ3JheS01MDAgaG92ZXI6Ymctd2hpdGUvNSd9YH0+XFxuICAgICAgICAgICAge3RbYCR7a31UYWJgXSB8fCBrfVxcbiAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgICkpfVxcbiAgICAgIDwvZGl2PlxcblxcbiAgICAgIHt0YWIgPT09ICdyZXF1ZXN0cycgJiYgKFxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ2FwLTRcXFwiPlxcbiAgICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtd2hpdGUgbWItNCBib3JkZXItci00IGJvcmRlci1yZWQtNjAwIHByLTRcXFwiPnt0LnJlcXVlc3RzVGFifTwvaDI+XFxuICAgICAgICAgIHtyZXFzLmxlbmd0aCA9PT0gMCA/IChcXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicC0xMCB0ZXh0LWNlbnRlciBvcGFjaXR5LTMwIGZvbnQtYmxhY2sgdGV4dC14cyB1cHBlcmNhc2VcXFwiPnt0Lm5vUmVxdWVzdHN9PC9kaXY+XFxuICAgICAgICAgICkgOiByZXFzLm1hcChyID0+IChcXG4gICAgICAgICAgICA8ZGl2IGtleT17ci5pZH0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC01IHJvdW5kZWQtM3hsIGZsZXggZmxleC1jb2wgc206ZmxleC1yb3cganVzdGlmeS1iZXR3ZWVuIGl0ZW1zLWNlbnRlciBnYXAtNFxcXCI+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwidGV4dC1jZW50ZXIgc206dGV4dC1yaWdodFxcXCI+XFxuICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwiZm9udC1ibGFjayB0ZXh0LXdoaXRlIHRleHQtbGdcXFwiPntyLnVzZXJOYW1lfTwvcD5cXG4gICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC01MDAgdGV4dC1bMTBweF0gZm9udC1ibGFjayB1cHBlcmNhc2VcXFwiPntyLnBsYW5UeXBlfTwvcD5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZ2FwLTJcXFwiPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IGFwcHJvdmVVc2VyKHIpfSBjbGFzc05hbWU9XFxcImJnLWdyZWVuLTYwMCBweC02IHB5LTIgcm91bmRlZC14bCB0ZXh0LVsxMHB4XSBmb250LWJsYWNrIHVwcGVyY2FzZSBzaGFkb3ctbGdcXFwiPtmF2YjYp9mB2YLYqTwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IGRlbGV0ZURvYyhkb2MoZGIsICdzdWJzY3JpcHRpb25fcmVxdWVzdHMnLCByLmlkKSl9IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMC8yMCB0ZXh0LXJlZC02MDAgYm9yZGVyIGJvcmRlci1yZWQtNjAwLzMwIHB4LTYgcHktMiByb3VuZGVkLXhsIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlXFxcIj7YsdmB2LY8L2J1dHRvbj5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICApKX1cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgICl9XFxuXFxuICAgICAge3RhYiA9PT0gJ3VzZXJzJyAmJiAoXFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBnYXAtNFxcXCI+XFxuICAgICAgICAgIDxoMiBjbGFzc05hbWU9XFxcInRleHQteGwgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC13aGl0ZSBtYi00IGJvcmRlci1yLTQgYm9yZGVyLXJlZC02MDAgcHItNFxcXCI+e3QudXNlcnNUYWJ9PC9oMj5cXG4gICAgICAgICAge3VzZXJzLm1hcCh1ID0+IChcXG4gICAgICAgICAgICA8ZGl2IGtleT17dS5pZH0gY2xhc3NOYW1lPVxcXCJiZy1ibGFjay80MCBiYWNrZHJvcC1ibHVyLXhsIHAtNSByb3VuZGVkLVsycmVtXSBib3JkZXIgYm9yZGVyLXdoaXRlLzUgZmxleCBmbGV4LWNvbCBzbTpmbGV4LXJvdyBpdGVtcy1jZW50ZXIganVzdGlmeS1iZXR3ZWVuIGdhcC00IGdyb3VwIGhvdmVyOmJvcmRlci1yZWQtNjAwLzMwIHRyYW5zaXRpb24tYWxsIHNoYWRvdy14bFxcXCI+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTRcXFwiPlxcbiAgICAgICAgICAgICAgICA8aW1nIHNyYz17dS5waG90b1VybH0gY2xhc3NOYW1lPVxcXCJ3LTEyIGgtMTIgcm91bmRlZC14bCBib3JkZXItMiBib3JkZXItcmVkLTYwMC8yMCBvYmplY3QtY292ZXJcXFwiIC8+XFxuICAgICAgICAgICAgICAgIDxkaXY+XFxuICAgICAgICAgICAgICAgICAgPGg0IGNsYXNzTmFtZT1cXFwiZm9udC1ibGFjayB0ZXh0LXdoaXRlIHRleHQtYmFzZVxcXCI+e3UubmFtZX08L2g0PlxcbiAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1bOXB4XSB0ZXh0LXJlZC01MDAgdXBwZXJjYXNlXFxcIj57dS5pc1N1YnNjcmliZWQgPyBgJHt1LnN1YnNjcmlwdGlvblR5cGV9YCA6IHQuZnJlZX08L3A+XFxuICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMiBmbGV4LXdyYXAganVzdGlmeS1jZW50ZXJcXFwiPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHVwZGF0ZURvYyhkb2MoZGIsICd1c2VycycsIHUuaWQpLCB7IGlzTXV0ZWQ6ICF1LmlzTXV0ZWQgfSl9IGNsYXNzTmFtZT17YHAtMiBweC00IHJvdW5kZWQtbGcgdGV4dC1bOXB4XSBmb250LWJsYWNrIHVwcGVyY2FzZSB0cmFuc2l0aW9uLWFsbCAke3UuaXNNdXRlZCA/ICdiZy1ncmF5LTYwMCB0ZXh0LXdoaXRlJyA6ICdiZy15ZWxsb3ctNjAwLzIwIHRleHQteWVsbG93LTYwMCBib3JkZXIgYm9yZGVyLXllbGxvdy02MDAvMzAnfWB9PlxcbiAgICAgICAgICAgICAgICAgICB7dS5pc011dGVkID8gdC51bm11dGUgOiB0Lm11dGV9XFxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHVwZGF0ZURvYyhkb2MoZGIsICd1c2VycycsIHUuaWQpLCB7IGlzQmFubmVkOiAhdS5pc0Jhbm5lZCB9KX0gY2xhc3NOYW1lPXtgcC0yIHB4LTQgcm91bmRlZC1sZyB0ZXh0LVs5cHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYW5zaXRpb24tYWxsICR7dS5pc0Jhbm5lZCA/ICdiZy13aGl0ZS81IHRleHQtZ3JlZW4tNTAwJyA6ICdiZy1yZWQtNjAwLzIwIHRleHQtcmVkLTYwMCBib3JkZXIgYm9yZGVyLXJlZC02MDAvMzAnfWB9PlxcbiAgICAgICAgICAgICAgICAgICB7dS5pc0Jhbm5lZCA/IHQudW5iYW4gOiB0LmJhbn1cXG4gICAgICAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gZGVsZXRlRG9jKGRvYyhkYiwgJ3VzZXJzJywgdS5pZCkpfSBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzUgcC0yIHJvdW5kZWQtbGcgdGV4dC1ncmF5LTUwMCBob3Zlcjp0ZXh0LXJlZC02MDAgdHJhbnNpdGlvbi1hbGxcXFwiPlxcbiAgICAgICAgICAgICAgICAgICA8VHJhc2gyIHNpemU9ezE2fS8+XFxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICkpfVxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgKX1cXG5cXG4gICAgICB7dGFiID09PSAnY29udGVudCcgJiYgKFxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMTZcXFwiPlxcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBtZDpncmlkLWNvbHMtMiBnYXAtMTBcXFwiPlxcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJnbGFzcy1lZmZlY3QgcC02IHNtOnAtOCByb3VuZGVkLVsyLjVyZW1dIHNwYWNlLXktNlxcXCI+XFxuICAgICAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMyBib3JkZXItYiBib3JkZXItd2hpdGUvMTAgcGItNFxcXCI+PFZpZGVvSWNvbiBjbGFzc05hbWU9XFxcInRleHQtcmVkLTYwMFxcXCIvPiB7ZWRpdGluZ1ZpZElkID8gXFxcItiq2LnYr9mK2YQg2YHZitiv2YrZiFxcXCIgOiBcXFwi2KXYttin2YHYqSDZgdmK2K/ZitmIINis2K/ZitivXFxcIn08L2gzPlxcbiAgICAgICAgICAgICAgPGlucHV0IHBsYWNlaG9sZGVyPVxcXCLYp9mE2LnZhtmI2KfZhlxcXCIgdmFsdWU9e25ld1ZpZC50aXRsZX0gb25DaGFuZ2U9e2UgPT4gc2V0TmV3VmlkKHsuLi5uZXdWaWQsIHRpdGxlOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgdGV4dC13aGl0ZSB0ZXh0LXhzIG91dGxpbmUtbm9uZVxcXCIgLz5cXG4gICAgICAgICAgICAgIDx0ZXh0YXJlYSBwbGFjZWhvbGRlcj1cXFwi2KfZhNmI2LXZgVxcXCIgdmFsdWU9e25ld1ZpZC5kZXNjcmlwdGlvbn0gb25DaGFuZ2U9e2UgPT4gc2V0TmV3VmlkKHsuLi5uZXdWaWQsIGRlc2NyaXB0aW9uOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgaC0yMCB0ZXh0LXdoaXRlIHRleHQteHMgb3V0bGluZS1ub25lXFxcIiAvPlxcbiAgICAgICAgICAgICAgPEZpbGVJbnB1dCBsYWJlbD1cXFwi2KfZhNmB2YrYr9mK2YggKFlvdVR1YmUvRXh0ZXJuYWwpXFxcIiBwbGFjZWhvbGRlcj1cXFwi2LHYp9io2Lcg2KfZhNmB2YrYr9mK2YhcXFwiIHZhbHVlPXtuZXdWaWQudmlkZW9Vcmx9IG9uVmFsdWVDaGFuZ2U9eyh2YWwpID0+IHNldE5ld1ZpZCh7Li4ubmV3VmlkLCB2aWRlb1VybDogdmFsfSl9IC8+XFxuICAgICAgICAgICAgICA8RmlsZUlucHV0IGxhYmVsPVxcXCLYp9mE2LXZiNix2Kkg2KfZhNmF2LXYutix2KlcXFwiIHBsYWNlaG9sZGVyPVxcXCLYsdin2KjYtyDYp9mE2LXZiNix2KlcXFwiIHZhbHVlPXtuZXdWaWQudGh1bWJuYWlsVXJsfSBvblZhbHVlQ2hhbmdlPXsodmFsKSA9PiBzZXROZXdWaWQoey4uLm5ld1ZpZCwgdGh1bWJuYWlsVXJsOiB2YWx9KX0gLz5cXG4gICAgICAgICAgICAgIDxpbnB1dCBwbGFjZWhvbGRlcj17dC5zb3VyY2VVcmx9IHZhbHVlPXtuZXdWaWQuc291cmNlVXJsfSBvbkNoYW5nZT17ZSA9PiBzZXROZXdWaWQoey4uLm5ld1ZpZCwgc291cmNlVXJsOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgdGV4dC13aGl0ZSB0ZXh0LXhzXFxcIiAvPlxcbiAgICAgICAgICAgICAgPHNlbGVjdCB2YWx1ZT17bmV3VmlkLmNhdGVnb3J5fSBvbkNoYW5nZT17ZSA9PiBzZXROZXdWaWQoey4uLm5ld1ZpZCwgY2F0ZWdvcnk6IGUudGFyZ2V0LnZhbHVlIGFzIGFueX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy1ibGFjayBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHAtMyByb3VuZGVkLXhsIHRleHQtd2hpdGUgdGV4dC14c1xcXCI+XFxuICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XFxcIm9wZW5cXFwiPtmF2KrYp9itINmE2YTYrNmF2YrYuTwvb3B0aW9uPlxcbiAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVxcXCJzdXBlclxcXCI+2K7Yp9i1INio2KfZhNmG2K7YqNipPC9vcHRpb24+XFxuICAgICAgICAgICAgICA8L3NlbGVjdD5cXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiBweC0yXFxcIj5cXG4gICAgICAgICAgICAgICAgPGlucHV0IHR5cGU9XFxcImNoZWNrYm94XFxcIiBjaGVja2VkPXtuZXdWaWQuYWxsb3dEb3dubG9hZH0gb25DaGFuZ2U9e2UgPT4gc2V0TmV3VmlkKHsuLi5uZXdWaWQsIGFsbG93RG93bmxvYWQ6IGUudGFyZ2V0LmNoZWNrZWR9KX0gY2xhc3NOYW1lPVxcXCJhY2NlbnQtcmVkLTYwMFxcXCIgLz5cXG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVxcXCJ0ZXh0LXhzIHRleHQtZ3JheS00MDBcXFwiPnt0LmFsbG93RG93bmxvYWR9PC9zcGFuPlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMlxcXCI+XFxuICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17c2F2ZVZpZGVvfSBjbGFzc05hbWU9XFxcImZsZXgtMSBiZy1yZWQtNjAwIHB5LTMgcm91bmRlZC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XSBzaGFkb3ctbGcgc2hhZG93LXJlZC02MDAvMjAgdGV4dC13aGl0ZVxcXCI+e2VkaXRpbmdWaWRJZCA/IFxcXCLYrdmB2Lgg2KfZhNiq2LnYr9mK2YTYp9iqXFxcIiA6IFxcXCLYpdi22KfZgdipINmB2YrYr9mK2YhcXFwifTwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICB7ZWRpdGluZ1ZpZElkICYmIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRFZGl0aW5nVmlkSWQobnVsbCk7IHNldE5ld1ZpZCh7IHRpdGxlOiBcXFwiXFxcIiwgZGVzY3JpcHRpb246IFxcXCJcXFwiLCB0aHVtYm5haWxVcmw6IFxcXCJcXFwiLCB2aWRlb1VybDogXFxcIlxcXCIsIHNvdXJjZVVybDogXFxcIlxcXCIsIGNhdGVnb3J5OiAnb3BlbicgfSk7IH19IGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvMTAgcHgtNCByb3VuZGVkLXhsIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtd2hpdGVcXFwiPtil2YTYutin2KE8L2J1dHRvbj59XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ2xhc3MtZWZmZWN0IHAtNiBzbTpwLTggcm91bmRlZC1bMi41cmVtXSBzcGFjZS15LTZcXFwiPlxcbiAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cXFwidGV4dC14bCBmb250LWJsYWNrIHRleHQtd2hpdGUgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTMgYm9yZGVyLWIgYm9yZGVyLXdoaXRlLzEwIHBiLTRcXFwiPjxCb29rT3BlbiBjbGFzc05hbWU9XFxcInRleHQtcmVkLTYwMFxcXCIvPiB7ZWRpdGluZ0Jvb2tJZCA/IFxcXCLYqti52K/ZitmEINix2YjYp9mK2KlcXFwiIDogXFxcItil2LbYp9mB2Kkg2LHZiNin2YrYqSDYrNiv2YrYr9ipXFxcIn08L2gzPlxcbiAgICAgICAgICAgICAgPGlucHV0IHBsYWNlaG9sZGVyPVxcXCLYp9mE2LnZhtmI2KfZhlxcXCIgdmFsdWU9e25ld0Jvb2sudGl0bGV9IG9uQ2hhbmdlPXtlID0+IHNldE5ld0Jvb2soey4uLm5ld0Jvb2ssIHRpdGxlOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgdGV4dC13aGl0ZSB0ZXh0LXhzIG91dGxpbmUtbm9uZVxcXCIgLz5cXG4gICAgICAgICAgICAgIDx0ZXh0YXJlYSBwbGFjZWhvbGRlcj1cXFwi2KfZhNmI2LXZgVxcXCIgdmFsdWU9e25ld0Jvb2suZGVzY3JpcHRpb259IG9uQ2hhbmdlPXtlID0+IHNldE5ld0Jvb2soey4uLm5ld0Jvb2ssIGRlc2NyaXB0aW9uOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgaC0yMCB0ZXh0LXdoaXRlIHRleHQteHMgb3V0bGluZS1ub25lXFxcIiAvPlxcbiAgICAgICAgICAgICAgPEZpbGVJbnB1dCBsYWJlbD1cXFwi2KfZhNix2YjYp9mK2KkgKEdvb2dsZSBEcml2ZS9QREYpXFxcIiBwbGFjZWhvbGRlcj1cXFwi2LHYp9io2Lcg2KfZhNix2YjYp9mK2KlcXFwiIHZhbHVlPXtuZXdCb29rLmJvb2tVcmx9IG9uVmFsdWVDaGFuZ2U9eyh2YWwpID0+IHNldE5ld0Jvb2soey4uLm5ld0Jvb2ssIGJvb2tVcmw6IHZhbH0pfSAvPlxcbiAgICAgICAgICAgICAgPEZpbGVJbnB1dCBsYWJlbD1cXFwi2KfZhNi12YjYsdipINin2YTZhdi12LrYsdipXFxcIiBwbGFjZWhvbGRlcj1cXFwi2LHYp9io2Lcg2KfZhNi12YjYsdipXFxcIiB2YWx1ZT17bmV3Qm9vay50aHVtYm5haWxVcmx9IG9uVmFsdWVDaGFuZ2U9eyh2YWwpID0+IHNldE5ld0Jvb2soey4uLm5ld0Jvb2ssIHRodW1ibmFpbFVybDogdmFsfSl9IC8+XFxuICAgICAgICAgICAgICA8aW5wdXQgcGxhY2Vob2xkZXI9e3Quc291cmNlVXJsfSB2YWx1ZT17bmV3Qm9vay5zb3VyY2VVcmx9IG9uQ2hhbmdlPXtlID0+IHNldE5ld0Jvb2soey4uLm5ld0Jvb2ssIHNvdXJjZVVybDogZS50YXJnZXQudmFsdWV9KX0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgYmctd2hpdGUvNSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHAtMyByb3VuZGVkLXhsIHRleHQtd2hpdGUgdGV4dC14c1xcXCIgLz5cXG4gICAgICAgICAgICAgIDxzZWxlY3QgdmFsdWU9e25ld0Jvb2suY2F0ZWdvcnl9IG9uQ2hhbmdlPXtlID0+IHNldE5ld0Jvb2soey4uLm5ld0Jvb2ssIGNhdGVnb3J5OiBlLnRhcmdldC52YWx1ZSBhcyBhbnl9KX0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgYmctYmxhY2sgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTMgcm91bmRlZC14bCB0ZXh0LXdoaXRlIHRleHQteHNcXFwiPlxcbiAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVxcXCJvcGVuXFxcIj7Zhdiq2KfYrSDZhNmE2KzZhdmK2Lk8L29wdGlvbj5cXG4gICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cXFwic3VwZXJcXFwiPtiu2KfYtSDYqNin2YTZhtiu2KjYqTwvb3B0aW9uPlxcbiAgICAgICAgICAgICAgPC9zZWxlY3Q+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgcHgtMlxcXCI+XFxuICAgICAgICAgICAgICAgIDxpbnB1dCB0eXBlPVxcXCJjaGVja2JveFxcXCIgY2hlY2tlZD17bmV3Qm9vay5hbGxvd0Rvd25sb2FkfSBvbkNoYW5nZT17ZSA9PiBzZXROZXdCb29rKHsuLi5uZXdCb29rLCBhbGxvd0Rvd25sb2FkOiBlLnRhcmdldC5jaGVja2VkfSl9IGNsYXNzTmFtZT1cXFwiYWNjZW50LXJlZC02MDBcXFwiIC8+XFxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC14cyB0ZXh0LWdyYXktNDAwXFxcIj57dC5hbGxvd0Rvd25sb2FkfTwvc3Bhbj5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZ2FwLTJcXFwiPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e3NhdmVCb29rfSBjbGFzc05hbWU9XFxcImZsZXgtMSBiZy1yZWQtNjAwIHB5LTMgcm91bmRlZC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XSBzaGFkb3ctbGcgc2hhZG93LXJlZC02MDAvMjAgdGV4dC13aGl0ZVxcXCI+e2VkaXRpbmdCb29rSWQgPyBcXFwi2K3Zgdi4INin2YTYqti52K/ZitmE2KfYqlxcXCIgOiBcXFwi2KXYttin2YHYqSDYsdmI2KfZitipXFxcIn08L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAge2VkaXRpbmdCb29rSWQgJiYgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB7IHNldEVkaXRpbmdCb29rSWQobnVsbCk7IHNldE5ld0Jvb2soeyB0aXRsZTogXFxcIlxcXCIsIGRlc2NyaXB0aW9uOiBcXFwiXFxcIiwgdGh1bWJuYWlsVXJsOiBcXFwiXFxcIiwgYm9va1VybDogXFxcIlxcXCIsIHNvdXJjZVVybDogXFxcIlxcXCIsIGNhdGVnb3J5OiAnb3BlbicgfSk7IH19IGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvMTAgcHgtNCByb3VuZGVkLXhsIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtd2hpdGVcXFwiPtil2YTYutin2KE8L2J1dHRvbj59XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LThcXFwiPlxcbiAgICAgICAgICAgIDxoMyBjbGFzc05hbWU9XFxcInRleHQteGwgZm9udC1ibGFjayB1cHBlcmNhc2UgYm9yZGVyLXItNCBib3JkZXItcmVkLTYwMCBwci00IHRleHQtd2hpdGVcXFwiPtil2K/Yp9ix2Kkg2KfZhNmF2K3YqtmI2Ykg2KfZhNit2KfZhNmKPC9oMz5cXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBncmlkLWNvbHMtMiBzbTpncmlkLWNvbHMtMiBsZzpncmlkLWNvbHMtMyBnYXAtNFxcXCI+XFxuICAgICAgICAgICAgICB7Wy4uLnZpZGVvcywgLi4uYm9va3NdLm1hcCgoaXRlbTogYW55KSA9PiAoXFxuICAgICAgICAgICAgICAgIDxkaXYga2V5PXtpdGVtLmlkfSBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcm91bmRlZC0yeGwgZmxleCBmbGV4LWNvbCBqdXN0aWZ5LWJldHdlZW4gZ3JvdXBcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMyBvdmVyZmxvdy1oaWRkZW4gbWItM1xcXCI+XFxuICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz17aXRlbS50aHVtYm5haWxVcmwgfHwgTE9HT19VUkx9IGNsYXNzTmFtZT1cXFwidy0xMCBoLTEwIHJvdW5kZWQtbGcgb2JqZWN0LWNvdmVyIGJvcmRlciBib3JkZXItd2hpdGUvMTBcXFwiIC8+XFxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XFxcInRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSB0cnVuY2F0ZVxcXCI+e2l0ZW0udGl0bGV9PC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGdhcC0xIGp1c3RpZnktZW5kXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4ge1xcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoJ3ZpZGVvVXJsJyBpbiBpdGVtKSB7XFxuICAgICAgICAgICAgICAgICAgICAgICAgc2V0RWRpdGluZ1ZpZElkKGl0ZW0uaWQpO1xcbiAgICAgICAgICAgICAgICAgICAgICAgIHNldE5ld1ZpZCh7Li4uaXRlbX0pO1xcbiAgICAgICAgICAgICAgICAgICAgICB9IGVsc2Uge1xcbiAgICAgICAgICAgICAgICAgICAgICAgIHNldEVkaXRpbmdCb29rSWQoaXRlbS5pZCk7XFxuICAgICAgICAgICAgICAgICAgICAgICAgc2V0TmV3Qm9vayh7Li4uaXRlbX0pO1xcbiAgICAgICAgICAgICAgICAgICAgICB9XFxuICAgICAgICAgICAgICAgICAgICAgIHdpbmRvdy5zY3JvbGxUbyh7IHRvcDogMCwgYmVoYXZpb3I6ICdzbW9vdGgnIH0pO1xcbiAgICAgICAgICAgICAgICAgICAgfX0gY2xhc3NOYW1lPVxcXCJwLTIgdGV4dC1ibHVlLTUwMCBob3ZlcjpiZy1ibHVlLTUwMC8xMCByb3VuZGVkLWxnIHRyYW5zaXRpb24tY29sb3JzXFxcIj48RWRpdDMgc2l6ZT17MTR9Lz48L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gZGVsZXRlRG9jKGRvYyhkYiwgJ3ZpZGVvVXJsJyBpbiBpdGVtID8gJ3ZpZGVvcycgOiAnYm9va3MnLCBpdGVtLmlkKSl9IGNsYXNzTmFtZT1cXFwicC0yIHRleHQtcmVkLTUwMCBob3ZlcjpiZy1yZWQtNTAwLzEwIHJvdW5kZWQtbGcgdHJhbnNpdGlvbi1jb2xvcnNcXFwiPjxUcmFzaDIgc2l6ZT17MTR9Lz48L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICApKX1cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgPC9kaXY+XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICApfVxcblxcbiAgICAgIHt0YWIgPT09ICdwb3N0cycgJiYgKFxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMTJcXFwiPlxcbiAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImJnLWJsYWNrLzQwIGJhY2tkcm9wLWJsdXItM3hsIHAtNiBzbTpwLTEwIHJvdW5kZWQtWzIuNXJlbV0gc206cm91bmRlZC1bNHJlbV0gYm9yZGVyIGJvcmRlci13aGl0ZS81IHNwYWNlLXktNlxcXCI+XFxuICAgICAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LTJ4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTNcXFwiPjxOZXdzcGFwZXIgY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC02MDBcXFwiLz4ge2VkaXRpbmdQb3N0SWQgPyBcXFwi2KrYudiv2YrZhCDZhdmG2LTZiNixXFxcIiA6IFxcXCLZhti02LEg2KrYrdiv2YrYqyDZhNmE2LnZhdin2YTZgtipXFxcIn08L2gzPlxcbiAgICAgICAgICAgICAgPGlucHV0IHBsYWNlaG9sZGVyPVxcXCLYp9mE2LnZhtmI2KfZhlxcXCIgdmFsdWU9e25ld1Bvc3QudGl0bGV9IG9uQ2hhbmdlPXtlID0+IHNldE5ld1Bvc3Qoey4uLm5ld1Bvc3QsIHRpdGxlOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQteGwgdGV4dC13aGl0ZSBvdXRsaW5lLW5vbmUgZm9udC1ib2xkIHRleHQtc21cXFwiIC8+XFxuICAgICAgICAgICAgICA8dGV4dGFyZWEgcGxhY2Vob2xkZXI9XFxcItin2YTZhdit2KrZiNmJXFxcIiB2YWx1ZT17bmV3UG9zdC5jb250ZW50fSBvbkNoYW5nZT17ZSA9PiBzZXROZXdQb3N0KHsuLi5uZXdQb3N0LCBjb250ZW50OiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQteGwgdGV4dC13aGl0ZSBvdXRsaW5lLW5vbmUgaC00MCB0ZXh0LXNtXFxcIiAvPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktNFxcXCI+XFxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBqdXN0aWZ5LWJldHdlZW4gaXRlbXMtY2VudGVyXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1bMTBweF0gZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC1ncmF5LTUwMFxcXCI+2KfZhNi12YjYsSAo2K3YqtmJIDMwINi12YjYsdipKTwvc3Bhbj5cXG4gICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0TmV3UG9zdCh7Li4ubmV3UG9zdCwgaW1hZ2VzOiBbXX0pfSBjbGFzc05hbWU9XFxcInRleHQtWzlweF0gdGV4dC1yZWQtNTAwIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHVuZGVybGluZVxcXCI+2KXYudin2K/YqSDYqti52YrZitmGPC9idXR0b24+XFxuICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdyaWQtY29scy0xIHNtOmdyaWQtY29scy0yIGdhcC00XFxcIj5cXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVs5cHhdIHRleHQtZ3JheS02MDAgdXBwZXJjYXNlIGZvbnQtYmxhY2tcXFwiPtix2YHYuSDZhdmGINin2YTYrNmH2KfYsjwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dCB0eXBlPVxcXCJmaWxlXFxcIiBtdWx0aXBsZSBhY2NlcHQ9XFxcImltYWdlLypcXFwiIG9uQ2hhbmdlPXtoYW5kbGVQb3N0SW1hZ2VzfSBjbGFzc05hbWU9XFxcInctZnVsbCB0ZXh0LVsxMHB4XSB0ZXh0LWdyYXktNTAwIGZpbGU6bXItNCBmaWxlOnB5LTIgZmlsZTpweC00IGZpbGU6cm91bmRlZC1mdWxsIGZpbGU6Ym9yZGVyLTAgZmlsZTp0ZXh0LVs5cHhdIGZpbGU6Zm9udC1ibGFjayBmaWxlOmJnLXJlZC02MDAgZmlsZTp0ZXh0LXdoaXRlXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS0yXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1bOXB4XSB0ZXh0LWdyYXktNjAwIHVwcGVyY2FzZSBmb250LWJsYWNrXFxcIj7Ysdin2KjYtyDYtdmI2LHYqSDYrtin2LHYrNmKPC9wPlxcbiAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZ2FwLTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0IGlkPVxcXCJwb3N0LXVybC1pbWctYWRtaW5cXFwiIHBsYWNlaG9sZGVyPVxcXCLYsdin2KjYtyBVUkxcXFwiIGNsYXNzTmFtZT1cXFwiZmxleC0xIGJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTIgcm91bmRlZC14bCB0ZXh0LVsxMHB4XSB0ZXh0LXdoaXRlXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB7IFxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBpbnB1dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb3N0LXVybC1pbWctYWRtaW4nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBpZihpbnB1dC52YWx1ZSkgc2V0TmV3UG9zdChwID0+ICh7Li4ucCwgaW1hZ2VzOiBbLi4ucC5pbWFnZXMsIGlucHV0LnZhbHVlXS5zbGljZSgwLCAzMCl9KSk7XFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGlucHV0LnZhbHVlID0gXFxcIlxcXCI7XFxuICAgICAgICAgICAgICAgICAgICAgICAgICB9fSBjbGFzc05hbWU9XFxcImJnLXJlZC02MDAgcC0yIHB4LTQgcm91bmRlZC14bCB0ZXh0LXhzIHRleHQtd2hpdGUgc2hhZG93LWxnXFxcIj4rPC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMiBvdmVyZmxvdy14LWF1dG8gcGItNCBzY3JvbGxiYXItaGlkZVxcXCI+XFxuICAgICAgICAgICAgICAgICAgICB7bmV3UG9zdC5pbWFnZXMubWFwKChpbWcsIGkpID0+IChcXG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBrZXk9e2l9IGNsYXNzTmFtZT1cXFwidy0xNiBoLTE2IHNocmluay0wIHJvdW5kZWQtbGcgb3ZlcmZsb3ctaGlkZGVuIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcmVsYXRpdmUgZ3JvdXBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPXtpbWd9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBvYmplY3QtY292ZXJcXFwiIC8+XFxuICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXROZXdQb3N0KHAgPT4gKHsuLi5wLCBpbWFnZXM6IHAuaW1hZ2VzLmZpbHRlcigoXywgaWR4KSA9PiBpZHggIT09IGkpfSkpfSBjbGFzc05hbWU9XFxcImFic29sdXRlIGluc2V0LTAgYmctcmVkLTYwMC84MCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgaGlkZGVuIGdyb3VwLWhvdmVyOmZsZXhcXFwiPjxYIHNpemU9ezEyfS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgKSl9XFxuICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPGlucHV0IHBsYWNlaG9sZGVyPXt0LnNvdXJjZVVybH0gdmFsdWU9e25ld1Bvc3Quc291cmNlVXJsfSBvbkNoYW5nZT17ZSA9PiBzZXROZXdQb3N0KHsuLi5uZXdQb3N0LCBzb3VyY2VVcmw6IGUudGFyZ2V0LnZhbHVlfSl9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcm91bmRlZC14bCB0ZXh0LXdoaXRlIG91dGxpbmUtbm9uZSB0ZXh0LXhzXFxcIiAvPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZ2FwLTNcXFwiPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e3NhdmVQb3N0fSBjbGFzc05hbWU9XFxcImZsZXgtMSBiZy1yZWQtNjAwIHB5LTQgcm91bmRlZC0yeGwgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC14cyB0cmFja2luZy13aWRlc3Qgc2hhZG93LTJ4bCBzaGFkb3ctcmVkLTYwMC8yMCB0ZXh0LXdoaXRlXFxcIj57ZWRpdGluZ1Bvc3RJZCA/IFxcXCLYrdmB2Lgg2KfZhNiq2LnYr9mK2YTYp9iqXFxcIiA6IFxcXCLZhti02LEg2YTZhNi52YXYp9mE2YLYqVxcXCJ9PC9idXR0b24+XFxuICAgICAgICAgICAgICAgIHtlZGl0aW5nUG9zdElkICYmIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRFZGl0aW5nUG9zdElkKG51bGwpOyBzZXROZXdQb3N0KHsgdGl0bGU6IFxcXCJcXFwiLCBjb250ZW50OiBcXFwiXFxcIiwgaW1hZ2VzOiBbXSwgc291cmNlVXJsOiBcXFwiXFxcIiB9KTsgfX0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS8xMCBweC02IHJvdW5kZWQtMnhsIGZvbnQtYmxhY2sgdGV4dC14cyB1cHBlcmNhc2UgdGV4dC13aGl0ZVxcXCI+2KXZhNi62KfYoTwvYnV0dG9uPn1cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS02XFxcIj5cXG4gICAgICAgICAgICAgIDxoMyBjbGFzc05hbWU9XFxcInRleHQteGwgZm9udC1ibGFjayB1cHBlcmNhc2UgYm9yZGVyLXItNCBib3JkZXItcmVkLTYwMCBwci00IHRleHQtd2hpdGVcXFwiPtil2K/Yp9ix2Kkg2KfZhNmF2YbYtNmI2LHYp9iqINin2YTYs9in2KjZgtipPC9oMz5cXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdhcC00XFxcIj5cXG4gICAgICAgICAgICAgICAge3Bvc3RzLm1hcChwID0+IChcXG4gICAgICAgICAgICAgICAgICA8ZGl2IGtleT17cC5pZH0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQtM3hsIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBnYXAtNCBncm91cFxcXCI+XFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTQgb3ZlcmZsb3ctaGlkZGVuXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAge3AuaW1hZ2VzWzBdICYmIDxpbWcgc3JjPXtwLmltYWdlc1swXX0gY2xhc3NOYW1lPVxcXCJ3LTE0IGgtMTQgcm91bmRlZC14bCBvYmplY3QtY292ZXIgYm9yZGVyIGJvcmRlci13aGl0ZS8xMFxcXCIgLz59XFxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJvdmVyZmxvdy1oaWRkZW5cXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwiZm9udC1ibGFjayB0ZXh0LXdoaXRlIHRleHQtc20gdHJ1bmNhdGVcXFwiPntwLnRpdGxlfTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtWzlweF0gdGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHVwcGVyY2FzZVxcXCI+e25ldyBEYXRlKHAudGltZXN0YW1wKS50b0xvY2FsZURhdGVTdHJpbmcoKX08L3A+XFxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMlxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRFZGl0aW5nUG9zdElkKHAuaWQpOyBzZXROZXdQb3N0KHsuLi5wfSk7IHdpbmRvdy5zY3JvbGxUbyh7IHRvcDogMCwgYmVoYXZpb3I6ICdzbW9vdGgnIH0pOyB9fSBjbGFzc05hbWU9XFxcInAtMyBiZy1ibHVlLTUwMC8xMCB0ZXh0LWJsdWUtNTAwIHJvdW5kZWQteGwgaG92ZXI6YmctYmx1ZS01MDAgaG92ZXI6dGV4dC13aGl0ZSB0cmFuc2l0aW9uLWFsbFxcXCI+PEVkaXQzIHNpemU9ezE2fS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gZGVsZXRlRG9jKGRvYyhkYiwgJ3Bvc3RzJywgcC5pZCkpfSBjbGFzc05hbWU9XFxcInAtMyBiZy1yZWQtNjAwLzEwIHRleHQtcmVkLTYwMCByb3VuZGVkLXhsIGhvdmVyOmJnLXJlZC02MDAgaG92ZXI6dGV4dC13aGl0ZSB0cmFuc2l0aW9uLWFsbFxcXCI+PFRyYXNoMiBzaXplPXsxNn0vPjwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICkpfVxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgICl9XFxuXFxuICAgICAge3RhYiA9PT0gJ3BsYW5zJyAmJiAoXFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS0xMlxcXCI+XFxuICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvNSBwLTYgc206cC0xMCByb3VuZGVkLVsyLjVyZW1dIGJvcmRlciBib3JkZXItd2hpdGUvMTAgc3BhY2UteS02XFxcIj5cXG4gICAgICAgICAgICAgIDxoMyBjbGFzc05hbWU9XFxcInRleHQteGwgZm9udC1ibGFjayB1cHBlcmNhc2UgYm9yZGVyLWIgYm9yZGVyLXdoaXRlLzEwIHBiLTQgdGV4dC13aGl0ZVxcXCI+e2VkaXRpbmdQbGFuSWQgPyBcXFwi2KrYudiv2YrZhCDYqNin2YLYqVxcXCIgOiBcXFwi2KXYttin2YHYqSDYqNin2YLYqSDYrNiv2YrYr9ipXFxcIn08L2gzPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgc206Z3JpZC1jb2xzLTIgZ2FwLTRcXFwiPlxcbiAgICAgICAgICAgICAgICA8aW5wdXQgcGxhY2Vob2xkZXI9XFxcItin2LPZhSDYp9mE2KjYp9mC2KlcXFwiIHZhbHVlPXtuZXdQbGFuLm5hbWV9IG9uQ2hhbmdlPXtlID0+IHNldE5ld1BsYW4oey4uLm5ld1BsYW4sIG5hbWU6IGUudGFyZ2V0LnZhbHVlfSl9IGNsYXNzTmFtZT1cXFwiYmctYmxhY2svNDAgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcm91bmRlZC14bCB0ZXh0LXdoaXRlIHRleHQteHMgb3V0bGluZS1ub25lXFxcIiAvPlxcbiAgICAgICAgICAgICAgICA8aW5wdXQgcGxhY2Vob2xkZXI9XFxcItin2YTYs9i52LFcXFwiIHR5cGU9XFxcIm51bWJlclxcXCIgdmFsdWU9e25ld1BsYW4ucHJpY2V9IG9uQ2hhbmdlPXtlID0+IHNldE5ld1BsYW4oey4uLm5ld1BsYW4sIHByaWNlOiBOdW1iZXIoZS50YXJnZXQudmFsdWUpfSl9IGNsYXNzTmFtZT1cXFwiYmctYmxhY2svNDAgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcm91bmRlZC14bCB0ZXh0LXdoaXRlIHRleHQteHMgb3V0bGluZS1ub25lXFxcIiAvPlxcbiAgICAgICAgICAgICAgICA8aW5wdXQgcGxhY2Vob2xkZXI9XFxcItin2YTZhdiv2KkgKNix2YLZhSlcXFwiIHR5cGU9XFxcIm51bWJlclxcXCIgdmFsdWU9e25ld1BsYW4uZHVyYXRpb259IG9uQ2hhbmdlPXtlID0+IHNldE5ld1BsYW4oey4uLm5ld1BsYW4sIGR1cmF0aW9uOiBOdW1iZXIoZS50YXJnZXQudmFsdWUpfSl9IGNsYXNzTmFtZT1cXFwiYmctYmxhY2svNDAgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcm91bmRlZC14bCB0ZXh0LXdoaXRlIHRleHQteHMgb3V0bGluZS1ub25lXFxcIiAvPlxcbiAgICAgICAgICAgICAgICA8c2VsZWN0IHZhbHVlPXtuZXdQbGFuLnVuaXR9IG9uQ2hhbmdlPXtlID0+IHNldE5ld1BsYW4oey4uLm5ld1BsYW4sIHVuaXQ6IGUudGFyZ2V0LnZhbHVlIGFzIGFueX0pfSBjbGFzc05hbWU9XFxcImJnLWJsYWNrLzQwIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQteGwgdGV4dC13aGl0ZSB0ZXh0LXhzXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cXFwibWludXRlc1xcXCI+2K/Zgtin2KbZgjwvb3B0aW9uPlxcbiAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVxcXCJob3Vyc1xcXCI+2LPYp9i52KfYqjwvb3B0aW9uPlxcbiAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVxcXCJkYXlzXFxcIj7Yo9mK2KfZhTwvb3B0aW9uPlxcbiAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVxcXCJtb250aHNcXFwiPtij2LTZh9ixPC9vcHRpb24+XFxuICAgICAgICAgICAgICAgIDwvc2VsZWN0PlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8aW5wdXQgcGxhY2Vob2xkZXI9XFxcItix2YLZhSDZiNin2KrYs9in2Kgg2KfZhNiv2YHYuVxcXCIgdmFsdWU9e25ld1BsYW4ud2hhdHNhcHB9IG9uQ2hhbmdlPXtlID0+IHNldE5ld1BsYW4oey4uLm5ld1BsYW4sIHdoYXRzYXBwOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy1ibGFjay80MCBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHAtNCByb3VuZGVkLXhsIHRleHQtd2hpdGUgdGV4dC14cyBvdXRsaW5lLW5vbmVcXFwiIC8+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMlxcXCI+XFxuICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17c2F2ZVBsYW59IGNsYXNzTmFtZT1cXFwiZmxleC0xIGJnLXJlZC02MDAgcC00IHJvdW5kZWQteGwgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC14cyBzaGFkb3cteGwgdGV4dC13aGl0ZVxcXCI+e2VkaXRpbmdQbGFuSWQgPyBcXFwi2K3Zgdi4INin2YTYqti52K/ZitmE2KfYqlxcXCIgOiBcXFwi2K3Zgdi4INin2YTYqNin2YLYqVxcXCJ9PC9idXR0b24+XFxuICAgICAgICAgICAgICAgIHtlZGl0aW5nUGxhbklkICYmIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRFZGl0aW5nUGxhbklkKG51bGwpOyBzZXROZXdQbGFuKHsgbmFtZTogXFxcIlxcXCIsIHByaWNlOiAwLCB3aGF0c2FwcDogXFxcIlxcXCIsIGR1cmF0aW9uOiAzMCwgdW5pdDogJ2RheXMnIH0pOyB9fSBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzEwIHB4LTYgcm91bmRlZC14bCBmb250LWJsYWNrIHRleHQteHMgdXBwZXJjYXNlIHRleHQtd2hpdGVcXFwiPtil2YTYutin2KE8L2J1dHRvbj59XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktNlxcXCI+XFxuICAgICAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIGJvcmRlci1yLTQgYm9yZGVyLXJlZC02MDAgcHItNCB0ZXh0LXdoaXRlXFxcIj7Ypdiv2KfYsdipINin2YTYqNin2YLYp9iqINin2YTYrdin2YTZitipPC9oMz5cXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdyaWQtY29scy0yIHNtOmdyaWQtY29scy0yIGxnOmdyaWQtY29scy0zIGdhcC00XFxcIj5cXG4gICAgICAgICAgICAgICAge3BsYW5zLm1hcChwID0+IChcXG4gICAgICAgICAgICAgICAgICA8ZGl2IGtleT17cC5pZH0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC01IHJvdW5kZWQtM3hsIGZsZXggZmxleC1jb2wganVzdGlmeS1iZXR3ZWVuIGdhcC00IGdyb3VwXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJvdmVyZmxvdy1oaWRkZW5cXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdGV4dC13aGl0ZSB0ZXh0LXNtIHRydW5jYXRlXFxcIj57cC5uYW1lfTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC01MDAgdGV4dC1bOXB4XSBmb250LWJsYWNrIHVwcGVyY2FzZVxcXCI+e3AucHJpY2V9IHt0LmxlfSAvIHtwLmR1cmF0aW9ufSB7dFtwLnVuaXRdIHx8IHAudW5pdH08L3A+XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGdhcC0xIGp1c3RpZnktZW5kXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB7IHNldEVkaXRpbmdQbGFuSWQocC5pZCk7IHNldE5ld1BsYW4oey4uLnB9KTsgd2luZG93LnNjcm9sbFRvKHsgdG9wOiAwLCBiZWhhdmlvcjogJ3Ntb290aCcgfSk7IH19IGNsYXNzTmFtZT1cXFwicC0yIHRleHQtYmx1ZS01MDAgaG92ZXI6YmctYmx1ZS01MDAvMTAgcm91bmRlZC1sZyB0cmFuc2l0aW9uLWFsbFxcXCI+PEVkaXQzIHNpemU9ezE2fS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gZGVsZXRlRG9jKGRvYyhkYiwgJ3N1YnNjcmlwdGlvbl9wbGFucycsIHAuaWQpKX0gY2xhc3NOYW1lPVxcXCJwLTIgdGV4dC1yZWQtNTAwIGhvdmVyOmJnLXJlZC01MDAvMTAgcm91bmRlZC1sZyB0cmFuc2l0aW9uLWFsbFxcXCI+PFRyYXNoMiBzaXplPXsxNn0vPjwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICkpfVxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgICl9XFxuXFxuICAgICAge3RhYiA9PT0gJ3NlYXNvbnMnICYmIChcXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTEyXFxcIj5cXG4gICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJnbGFzcy1lZmZlY3QgcC02IHNtOnAtMTAgcm91bmRlZC1bMi41cmVtXSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHNwYWNlLXktNlxcXCI+XFxuICAgICAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMyBib3JkZXItYiBib3JkZXItd2hpdGUvMTAgcGItNFxcXCI+PExheWVycyBjbGFzc05hbWU9XFxcInRleHQtcmVkLTYwMFxcXCIvPiB7ZWRpdGluZ1NlYXNvbklkID8gXFxcItiq2LnYr9mK2YQg2YXZiNiz2YVcXFwiIDogXFxcItil2LbYp9mB2Kkg2YXZiNiz2YUg2KzYr9mK2K9cXFwifTwvaDM+XFxuICAgICAgICAgICAgICA8aW5wdXQgcGxhY2Vob2xkZXI9e3Quc2Vhc29uTmFtZX0gdmFsdWU9e25ld1NlYXNvbi50aXRsZX0gb25DaGFuZ2U9e2UgPT4gc2V0TmV3U2Vhc29uKHsuLi5uZXdTZWFzb24sIHRpdGxlOiBlLnRhcmdldC52YWx1ZX0pfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgdGV4dC13aGl0ZSB0ZXh0LXhzIG91dGxpbmUtbm9uZVxcXCIgLz5cXG4gICAgICAgICAgICAgIDx0ZXh0YXJlYSBwbGFjZWhvbGRlcj17dC5zZWFzb25EZXNjfSB2YWx1ZT17bmV3U2Vhc29uLmRlc2NyaXB0aW9ufSBvbkNoYW5nZT17ZSA9PiBzZXROZXdTZWFzb24oey4uLm5ld1NlYXNvbiwgZGVzY3JpcHRpb246IGUudGFyZ2V0LnZhbHVlfSl9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTMgcm91bmRlZC14bCBoLTIwIHRleHQtd2hpdGUgdGV4dC14cyBvdXRsaW5lLW5vbmVcXFwiIC8+XFxuICAgICAgICAgICAgICA8RmlsZUlucHV0IGxhYmVsPXt0LnNlYXNvbkNvdmVyfSBwbGFjZWhvbGRlcj1cXFwi2LHYp9io2Lcg2KfZhNi12YjYsdipXFxcIiB2YWx1ZT17bmV3U2Vhc29uLnRodW1ibmFpbFVybH0gb25WYWx1ZUNoYW5nZT17KHZhbCkgPT4gc2V0TmV3U2Vhc29uKHsuLi5uZXdTZWFzb24sIHRodW1ibmFpbFVybDogdmFsfSl9IC8+XFxuICAgICAgICAgICAgICA8c2VsZWN0IHZhbHVlPXtuZXdTZWFzb24uY2F0ZWdvcnl9IG9uQ2hhbmdlPXtlID0+IHNldE5ld1NlYXNvbih7Li4ubmV3U2Vhc29uLCBjYXRlZ29yeTogZS50YXJnZXQudmFsdWUgYXMgYW55fSl9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGJnLWJsYWNrIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC0zIHJvdW5kZWQteGwgdGV4dC13aGl0ZSB0ZXh0LXhzXFxcIj5cXG4gICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cXFwib3BlblxcXCI+2YXYqtin2K0g2YTZhNis2YXZiti5PC9vcHRpb24+XFxuICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XFxcInN1cGVyXFxcIj7Yrtin2LUg2KjYp9mE2YbYrtio2Kk8L29wdGlvbj5cXG4gICAgICAgICAgICAgIDwvc2VsZWN0PlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMlxcXCI+XFxuICAgICAgICAgICAgICAgIDxsYWJlbCBjbGFzc05hbWU9XFxcInRleHQteHMgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC1ncmF5LTUwMCBweC0yXFxcIj57dC5zZWxlY3RWaWRlb3N9PC9sYWJlbD5cXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ3JpZC1jb2xzLTIgc206Z3JpZC1jb2xzLTMgZ2FwLTIgbWF4LWgtNDAgb3ZlcmZsb3cteS1hdXRvIHAtMiBiZy1ibGFjay80MCByb3VuZGVkLXhsIGJvcmRlciBib3JkZXItd2hpdGUvNSBzY3JvbGxiYXItaGlkZVxcXCI+XFxuICAgICAgICAgICAgICAgICAge3ZpZGVvcy5tYXAodiA9PiAoXFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGtleT17di5pZH0gb25DbGljaz17KCkgPT4ge1xcbiAgICAgICAgICAgICAgICAgICAgICBjb25zdCBpZHMgPSBuZXdTZWFzb24udmlkZW9JZHMuaW5jbHVkZXModi5pZCkgPyBuZXdTZWFzb24udmlkZW9JZHMuZmlsdGVyKGlkID0+IGlkICE9PSB2LmlkKSA6IFsuLi5uZXdTZWFzb24udmlkZW9JZHMsIHYuaWRdO1xcbiAgICAgICAgICAgICAgICAgICAgICBzZXROZXdTZWFzb24oey4uLm5ld1NlYXNvbiwgdmlkZW9JZHM6IGlkc30pO1xcbiAgICAgICAgICAgICAgICAgICAgfX0gY2xhc3NOYW1lPXtgcC0yIHJvdW5kZWQtbGcgdGV4dC1bOXB4XSBmb250LWJsYWNrIGN1cnNvci1wb2ludGVyIHRyYW5zaXRpb24tYWxsIGJvcmRlciAke25ld1NlYXNvbi52aWRlb0lkcy5pbmNsdWRlcyh2LmlkKSA/ICdiZy1yZWQtNjAwIGJvcmRlci1yZWQtNTAwIHRleHQtd2hpdGUnIDogJ2JnLXdoaXRlLzUgYm9yZGVyLXdoaXRlLzEwIHRleHQtZ3JheS01MDAnfWB9PlxcbiAgICAgICAgICAgICAgICAgICAgICB7di50aXRsZX1cXG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICkpfVxcbiAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZ2FwLTJcXFwiPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e3NhdmVTZWFzb259IGNsYXNzTmFtZT1cXFwiZmxleC0xIGJnLXJlZC02MDAgcHktMyByb3VuZGVkLXhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtWzEwcHhdIHNoYWRvdy1sZyBzaGFkb3ctcmVkLTYwMC8yMCB0ZXh0LXdoaXRlXFxcIj57ZWRpdGluZ1NlYXNvbklkID8gXFxcItit2YHYuCDYp9mE2KrYudiv2YrZhNin2KpcXFwiIDogXFxcItil2LbYp9mB2Kkg2YXZiNiz2YVcXFwifTwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICB7ZWRpdGluZ1NlYXNvbklkICYmIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRFZGl0aW5nU2Vhc29uSWQobnVsbCk7IHNldE5ld1NlYXNvbih7IHRpdGxlOiBcXFwiXFxcIiwgZGVzY3JpcHRpb246IFxcXCJcXFwiLCB0aHVtYm5haWxVcmw6IFxcXCJcXFwiLCBjYXRlZ29yeTogJ29wZW4nLCB2aWRlb0lkczogW10gfSk7IH19IGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvMTAgcHgtNCByb3VuZGVkLXhsIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtd2hpdGVcXFwiPtil2YTYutin2KE8L2J1dHRvbj59XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktNlxcXCI+XFxuICAgICAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIGJvcmRlci1yLTQgYm9yZGVyLXJlZC02MDAgcHItNCB0ZXh0LXdoaXRlXFxcIj7Ypdiv2KfYsdipINin2YTZhdmI2KfYs9mFINin2YTYrdin2YTZitipPC9oMz5cXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdyaWQtY29scy0yIHNtOmdyaWQtY29scy0yIGxnOmdyaWQtY29scy0zIGdhcC00XFxcIj5cXG4gICAgICAgICAgICAgICAge3NlYXNvbnMubWFwKHMgPT4gKFxcbiAgICAgICAgICAgICAgICAgIDxkaXYga2V5PXtzLmlkfSBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTUgcm91bmRlZC0zeGwgZmxleCBmbGV4LWNvbCBqdXN0aWZ5LWJldHdlZW4gZ2FwLTQgZ3JvdXBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggaXRlbXMtY2VudGVyIGdhcC0zIG92ZXJmbG93LWhpZGRlblxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPXtzLnRodW1ibmFpbFVybCB8fCBMT0dPX1VSTH0gY2xhc3NOYW1lPVxcXCJ3LTEwIGgtMTAgcm91bmRlZC1sZyBvYmplY3QtY292ZXIgYm9yZGVyIGJvcmRlci13aGl0ZS8xMFxcXCIgLz5cXG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcIm92ZXJmbG93LWhpZGRlblxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJmb250LWJsYWNrIHRleHQtd2hpdGUgdGV4dC1zbSB0cnVuY2F0ZVxcXCI+e3MudGl0bGV9PC9wPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1yZWQtNTAwIHRleHQtWzlweF0gZm9udC1ibGFjayB1cHBlcmNhc2VcXFwiPntzLnZpZGVvSWRzLmxlbmd0aH0g2YHZitiv2YrZiDwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGdhcC0xIGp1c3RpZnktZW5kXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB7IHNldEVkaXRpbmdTZWFzb25JZChzLmlkKTsgc2V0TmV3U2Vhc29uKHsuLi5zfSk7IHdpbmRvdy5zY3JvbGxUbyh7IHRvcDogMCwgYmVoYXZpb3I6ICdzbW9vdGgnIH0pOyB9fSBjbGFzc05hbWU9XFxcInAtMiB0ZXh0LWJsdWUtNTAwIGhvdmVyOmJnLWJsdWUtNTAwLzEwIHJvdW5kZWQtbGcgdHJhbnNpdGlvbi1hbGxcXFwiPjxFZGl0MyBzaXplPXsxNn0vPjwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IGRlbGV0ZURvYyhkb2MoZGIsICdzZWFzb25zJywgcy5pZCkpfSBjbGFzc05hbWU9XFxcInAtMiB0ZXh0LXJlZC01MDAgaG92ZXI6YmctcmVkLTUwMC8xMCByb3VuZGVkLWxnIHRyYW5zaXRpb24tYWxsXFxcIj48VHJhc2gyIHNpemU9ezE2fS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgKSl9XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgKX1cXG4gICAgICB7dGFiID09PSAnc2V0dGluZ3MnICYmIChcXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTEyXFxcIj5cXG4gICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJnbGFzcy1lZmZlY3QgcC02IHNtOnAtMTAgcm91bmRlZC1bMi41cmVtXSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHNwYWNlLXktNlxcXCI+XFxuICAgICAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMyBib3JkZXItYiBib3JkZXItd2hpdGUvMTAgcGItNFxcXCI+PFNldHRpbmdzIGNsYXNzTmFtZT1cXFwidGV4dC1yZWQtNjAwXFxcIi8+IHt0LnNldHRpbmdzVGFifTwvaDM+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS0yXFxcIj5cXG4gICAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzTmFtZT1cXFwidGV4dC14cyBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LWdyYXktNTAwIHB4LTJcXFwiPnt0LmFkbWluTmFtZUxhYmVsfTwvbGFiZWw+XFxuICAgICAgICAgICAgICAgIDxpbnB1dCBwbGFjZWhvbGRlcj17dC5hZG1pbk5hbWVMYWJlbH0gdmFsdWU9e25ld0FkbWluTmFtZX0gb25DaGFuZ2U9e2UgPT4gc2V0TmV3QWRtaW5OYW1lKGUudGFyZ2V0LnZhbHVlKX0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgYmctd2hpdGUvNSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHAtMyByb3VuZGVkLXhsIHRleHQtd2hpdGUgdGV4dC14cyBvdXRsaW5lLW5vbmVcXFwiIC8+XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17c2F2ZVNldHRpbmdzfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy1yZWQtNjAwIHB5LTMgcm91bmRlZC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XSBzaGFkb3ctbGcgc2hhZG93LXJlZC02MDAvMjAgdGV4dC13aGl0ZVxcXCI+e3Quc2F2ZVNldHRpbmdzfTwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgXFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicHQtNiBib3JkZXItdCBib3JkZXItd2hpdGUvMTBcXFwiPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e2Rvd25sb2FkUHJvamVjdEZpbGVzfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcHktNCByb3VuZGVkLXhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQteHMgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgZ2FwLTIgaG92ZXI6Ymctd2hpdGUvMTAgdHJhbnNpdGlvbi1hbGwgdGV4dC13aGl0ZVxcXCI+XFxuICAgICAgICAgICAgICAgICAgPERvd25sb2FkIHNpemU9ezE4fSBjbGFzc05hbWU9XFxcInRleHQtcmVkLTYwMFxcXCIgLz5cXG4gICAgICAgICAgICAgICAgICB7dC5kb3dubG9hZFByb2plY3R9XFxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgICl9XFxuXFxuICAgICAge3RhYiA9PT0gJ2NvbW1lbnRzJyAmJiAoXFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBnYXAtNFxcXCI+XFxuICAgICAgICAgIDxoMiBjbGFzc05hbWU9XFxcInRleHQteGwgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC13aGl0ZSBtYi00IGJvcmRlci1yLTQgYm9yZGVyLXJlZC02MDAgcHItNFxcXCI+e3QuY29tbWVudHNUYWJ9PC9oMj5cXG4gICAgICAgICAge2FsbENvbW1lbnRzLmxlbmd0aCA9PT0gMCA/IChcXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicC0xMCB0ZXh0LWNlbnRlciBvcGFjaXR5LTMwIGZvbnQtYmxhY2sgdGV4dC14cyB1cHBlcmNhc2VcXFwiPtmE2Kcg2KrZiNis2K8g2KrYudmE2YrZgtin2Kog2K3Yp9mE2YrYp9mLPC9kaXY+XFxuICAgICAgICAgICkgOiBhbGxDb21tZW50cy5tYXAoYyA9PiAoXFxuICAgICAgICAgICAgPGRpdiBrZXk9e2MuaWR9IGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvNSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHAtNCByb3VuZGVkLTJ4bCBmbGV4IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1jZW50ZXIgZ2FwLTRcXFwiPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggaXRlbXMtY2VudGVyIGdhcC0zXFxcIj5cXG4gICAgICAgICAgICAgICAgPGltZyBzcmM9e2MudXNlclBob3RvfSBjbGFzc05hbWU9XFxcInctMTAgaC0xMCByb3VuZGVkLWxnIG9iamVjdC1jb3ZlclxcXCIgLz5cXG4gICAgICAgICAgICAgICAgPGRpdj5cXG4gICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtd2hpdGUgZm9udC1ib2xkIHRleHQteHNcXFwiPntjLnVzZXJOYW1lfTogPHNwYW4gY2xhc3NOYW1lPVxcXCJmb250LW5vcm1hbCB0ZXh0LWdyYXktMzAwXFxcIj57Yy50ZXh0fTwvc3Bhbj48L3A+XFxuICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVs4cHhdIHRleHQtcmVkLTUwMCB1cHBlcmNhc2VcXFwiPtmB2Yo6IHtjLm1lZGlhVGl0bGV9PC9wPlxcbiAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBkZWxldGVEb2MoZG9jKGRiLCAnY29tbWVudHMnLCBjLmlkKSl9IGNsYXNzTmFtZT1cXFwidGV4dC1yZWQtNTAwIHAtMiBob3ZlcjpiZy1yZWQtNTAwLzEwIHJvdW5kZWQtbGcgdHJhbnNpdGlvbi1hbGxcXFwiPjxUcmFzaDIgc2l6ZT17MTZ9Lz48L2J1dHRvbj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgKSl9XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICApfVxcblxcbiAgICAgIHt0YWIgPT09ICdub3RpZnMnICYmIChcXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdhcC00XFxcIj5cXG4gICAgICAgICAgPGgyIGNsYXNzTmFtZT1cXFwidGV4dC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LXdoaXRlIG1iLTQgYm9yZGVyLXItNCBib3JkZXItcmVkLTYwMCBwci00XFxcIj7Ypdiv2KfYsdipINin2YTYqtmG2KjZitmH2KfYqjwvaDI+XFxuICAgICAgICAgIHtub3RpZmljYXRpb25zLm1hcChuID0+IChcXG4gICAgICAgICAgICA8ZGl2IGtleT17bi5pZH0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQtMnhsIGZsZXgganVzdGlmeS1iZXR3ZWVuIGl0ZW1zLWNlbnRlciBnYXAtNFxcXCI+XFxuICAgICAgICAgICAgICA8ZGl2PlxcbiAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtd2hpdGUgZm9udC1ib2xkIHRleHQtc21cXFwiPntuLnRpdGxlfTwvcD5cXG4gICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LWdyYXktNDAwIHRleHQteHNcXFwiPntuLm1lc3NhZ2V9PC9wPlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IGRlbGV0ZURvYyhkb2MoZGIsICdub3RpZmljYXRpb25zJywgbi5pZCkpfSBjbGFzc05hbWU9XFxcInRleHQtcmVkLTUwMCBwLTIgaG92ZXI6YmctcmVkLTUwMC8xMCByb3VuZGVkLWxnIHRyYW5zaXRpb24tYWxsXFxcIj48VHJhc2gyIHNpemU9ezE2fS8+PC9idXR0b24+XFxuICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICkpfVxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgKX1cXG4gICAgPC9kaXY+XFxuICApO1xcbn07XFxuXFxuY29uc3QgU2VhcmNoVmlldyA9ICgpID0+IHtcXG4gIGNvbnN0IHsgdCwgdmlkZW9zLCBib29rcywgc2Vhc29ucywgcG9zdHMsIHBsYW5zLCBzZWFyY2hRdWVyeSwgc2V0U2VhcmNoUXVlcnksIHNldFNlbGVjdGVkTWVkaWEsIHNldFZpZXcsIHNldFNlbGVjdGVkU2Vhc29uIH0gPSB1c2VDb250ZXh0KEFwcENvbnRleHQpO1xcblxcbiAgY29uc3QgZmlsdGVyZWRWaWRlb3MgPSB2aWRlb3MuZmlsdGVyKHYgPT4gdi50aXRsZS50b0xvd2VyQ2FzZSgpLmluY2x1ZGVzKHNlYXJjaFF1ZXJ5LnRvTG93ZXJDYXNlKCkpIHx8IHYuZGVzY3JpcHRpb24udG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhzZWFyY2hRdWVyeS50b0xvd2VyQ2FzZSgpKSk7XFxuICBjb25zdCBmaWx0ZXJlZEJvb2tzID0gYm9va3MuZmlsdGVyKGIgPT4gYi50aXRsZS50b0xvd2VyQ2FzZSgpLmluY2x1ZGVzKHNlYXJjaFF1ZXJ5LnRvTG93ZXJDYXNlKCkpIHx8IGIuZGVzY3JpcHRpb24udG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhzZWFyY2hRdWVyeS50b0xvd2VyQ2FzZSgpKSk7XFxuICBjb25zdCBmaWx0ZXJlZFNlYXNvbnMgPSBzZWFzb25zLmZpbHRlcihzID0+IHMudGl0bGUudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhzZWFyY2hRdWVyeS50b0xvd2VyQ2FzZSgpKSB8fCBzLmRlc2NyaXB0aW9uLnRvTG93ZXJDYXNlKCkuaW5jbHVkZXMoc2VhcmNoUXVlcnkudG9Mb3dlckNhc2UoKSkpO1xcbiAgY29uc3QgZmlsdGVyZWRQb3N0cyA9IHBvc3RzLmZpbHRlcihwID0+IHAudGl0bGUudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhzZWFyY2hRdWVyeS50b0xvd2VyQ2FzZSgpKSB8fCBwLmNvbnRlbnQudG9Mb3dlckNhc2UoKS5pbmNsdWRlcyhzZWFyY2hRdWVyeS50b0xvd2VyQ2FzZSgpKSk7XFxuICBjb25zdCBmaWx0ZXJlZFBsYW5zID0gcGxhbnMuZmlsdGVyKHAgPT4gcC5uYW1lLnRvTG93ZXJDYXNlKCkuaW5jbHVkZXMoc2VhcmNoUXVlcnkudG9Mb3dlckNhc2UoKSkpO1xcblxcbiAgY29uc3QgaGFzUmVzdWx0cyA9IGZpbHRlcmVkVmlkZW9zLmxlbmd0aCA+IDAgfHwgZmlsdGVyZWRCb29rcy5sZW5ndGggPiAwIHx8IGZpbHRlcmVkU2Vhc29ucy5sZW5ndGggPiAwIHx8IGZpbHRlcmVkUG9zdHMubGVuZ3RoID4gMCB8fCBmaWx0ZXJlZFBsYW5zLmxlbmd0aCA+IDA7XFxuXFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctN3hsIG14LWF1dG8gc3BhY2UteS0xMiBwYi0zMiBwdC00IHB4LTIgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ2xhc3MtZWZmZWN0IHAtNiBzbTpwLTEwIHJvdW5kZWQtWzIuNXJlbV0gYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBzcGFjZS15LTZcXFwiPlxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInJlbGF0aXZlXFxcIj5cXG4gICAgICAgICAgPFNlYXJjaCBjbGFzc05hbWU9XFxcImFic29sdXRlIGxlZnQtNCB0b3AtMS8yIC10cmFuc2xhdGUteS0xLzIgdGV4dC1ncmF5LTUwMFxcXCIgc2l6ZT17MjB9IC8+XFxuICAgICAgICAgIDxpbnB1dCBcXG4gICAgICAgICAgICBhdXRvRm9jdXNcXG4gICAgICAgICAgICBwbGFjZWhvbGRlcj17dC5zZWFyY2hQbGFjZWhvbGRlcn0gXFxuICAgICAgICAgICAgdmFsdWU9e3NlYXJjaFF1ZXJ5fSBcXG4gICAgICAgICAgICBvbkNoYW5nZT17ZSA9PiBzZXRTZWFyY2hRdWVyeShlLnRhcmdldC52YWx1ZSl9IFxcbiAgICAgICAgICAgIGNsYXNzTmFtZT1cXFwidy1mdWxsIGJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcGwtMTIgcm91bmRlZC0yeGwgdGV4dC13aGl0ZSB0ZXh0LXNtIG91dGxpbmUtbm9uZSBmb2N1czpib3JkZXItcmVkLTYwMCB0cmFuc2l0aW9uLWFsbFxcXCJcXG4gICAgICAgICAgLz5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgIDwvZGl2PlxcblxcbiAgICAgIHtzZWFyY2hRdWVyeSAmJiAoXFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS0xNlxcXCI+XFxuICAgICAgICAgIHshaGFzUmVzdWx0cyAmJiAoXFxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInRleHQtY2VudGVyIHB5LTIwIHNwYWNlLXktNFxcXCI+XFxuICAgICAgICAgICAgICA8U2VhcmNoIHNpemU9ezYwfSBjbGFzc05hbWU9XFxcInRleHQtZ3JheS03MDAgbXgtYXV0b1xcXCIgLz5cXG4gICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTUwMCBmb250LWJsYWNrXFxcIj57dC5ub1Jlc3VsdHN9PC9wPlxcbiAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICApfVxcblxcbiAgICAgICAgICB7ZmlsdGVyZWRTZWFzb25zLmxlbmd0aCA+IDAgJiYgKFxcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTZcXFwiPlxcbiAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cXFwidGV4dC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSBib3JkZXItci00IGJvcmRlci1yZWQtNjAwIHByLTQgdGV4dC13aGl0ZVxcXCI+e3Quc2Vhc29uc308L2gzPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ3JpZC1jb2xzLTIgc206Z3JpZC1jb2xzLTMgbWQ6Z3JpZC1jb2xzLTQgbGc6Z3JpZC1jb2xzLTUgZ2FwLTRcXFwiPlxcbiAgICAgICAgICAgICAgICB7ZmlsdGVyZWRTZWFzb25zLm1hcChzID0+IChcXG4gICAgICAgICAgICAgICAgICA8ZGl2IGtleT17cy5pZH0gb25DbGljaz17KCkgPT4geyBzZXRTZWxlY3RlZFNlYXNvbihzKTsgc2V0Vmlldygnc2Vhc29uLXZpZXcnKTsgfX0gY2xhc3NOYW1lPVxcXCJncm91cCBjdXJzb3ItcG9pbnRlciBzcGFjZS15LTNcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFzcGVjdC1bMy80XSByb3VuZGVkLVsycmVtXSBvdmVyZmxvdy1oaWRkZW4gYm9yZGVyIGJvcmRlci13aGl0ZS8xMCByZWxhdGl2ZSBzaGFkb3ctMnhsIHRyYW5zaXRpb24tYWxsIGR1cmF0aW9uLTUwMCBncm91cC1ob3ZlcjpzY2FsZS1bMS4wMl0gZ3JvdXAtaG92ZXI6Ym9yZGVyLXJlZC02MDAvNTBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz17cy50aHVtYm5haWxVcmx9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBvYmplY3QtY292ZXIgdHJhbnNpdGlvbi10cmFuc2Zvcm0gZHVyYXRpb24tNzAwIGdyb3VwLWhvdmVyOnNjYWxlLTExMFxcXCIgcmVmZXJyZXJQb2xpY3k9XFxcIm5vLXJlZmVycmVyXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgaW5zZXQtMCBiZy1ncmFkaWVudC10by10IGZyb20tYmxhY2sgdmlhLWJsYWNrLzIwIHRvLXRyYW5zcGFyZW50IG9wYWNpdHktODAgZ3JvdXAtaG92ZXI6b3BhY2l0eS0xMDAgdHJhbnNpdGlvbi1vcGFjaXR5XFxcIj48L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFic29sdXRlIGJvdHRvbS00IHJpZ2h0LTQgbGVmdC00XFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtd2hpdGUgZm9udC1ibGFjayB0ZXh0LXhzIHNtOnRleHQtc20gbGluZS1jbGFtcC0yIGxlYWRpbmctdGlnaHRcXFwiPntzLnRpdGxlfTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgbXQtMlxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVxcXCJ0ZXh0LVs4cHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHB4LTIgcHktMC41IHJvdW5kZWQtZnVsbCBiZy1yZWQtNjAwIHRleHQtd2hpdGVcXFwiPntzLnZpZGVvSWRzLmxlbmd0aH0ge3QudmlkZW9zfTwvc3Bhbj5cXG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgKSl9XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgKX1cXG5cXG4gICAgICAgICAge2ZpbHRlcmVkVmlkZW9zLmxlbmd0aCA+IDAgJiYgKFxcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTZcXFwiPlxcbiAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cXFwidGV4dC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSBib3JkZXItci00IGJvcmRlci1yZWQtNjAwIHByLTQgdGV4dC13aGl0ZVxcXCI+e3QuZnJlZVZpZGVvc308L2gzPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ3JpZC1jb2xzLTIgc206Z3JpZC1jb2xzLTMgbWQ6Z3JpZC1jb2xzLTQgbGc6Z3JpZC1jb2xzLTUgZ2FwLTRcXFwiPlxcbiAgICAgICAgICAgICAgICB7ZmlsdGVyZWRWaWRlb3MubWFwKHYgPT4gKFxcbiAgICAgICAgICAgICAgICAgIDxkaXYga2V5PXt2LmlkfSBvbkNsaWNrPXsoKSA9PiB7IHNldFNlbGVjdGVkTWVkaWEodik7IHNldFZpZXcoJ2hvbWUnKTsgd2luZG93LnNjcm9sbFRvKHt0b3A6MCwgYmVoYXZpb3I6J3Ntb290aCd9KTsgfX0gY2xhc3NOYW1lPVxcXCJncm91cCBjdXJzb3ItcG9pbnRlciBzcGFjZS15LTNcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFzcGVjdC12aWRlbyByb3VuZGVkLTJ4bCBvdmVyZmxvdy1oaWRkZW4gYm9yZGVyIGJvcmRlci13aGl0ZS8xMCByZWxhdGl2ZSBzaGFkb3ctMnhsIHRyYW5zaXRpb24tYWxsIGR1cmF0aW9uLTUwMCBncm91cC1ob3ZlcjpzY2FsZS1bMS4wMl0gZ3JvdXAtaG92ZXI6Ym9yZGVyLXJlZC02MDAvNTBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz17di50aHVtYm5haWxVcmx9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBvYmplY3QtY292ZXIgdHJhbnNpdGlvbi10cmFuc2Zvcm0gZHVyYXRpb24tNzAwIGdyb3VwLWhvdmVyOnNjYWxlLTExMFxcXCIgcmVmZXJyZXJQb2xpY3k9XFxcIm5vLXJlZmVycmVyXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgaW5zZXQtMCBiZy1ncmFkaWVudC10by10IGZyb20tYmxhY2sgdmlhLWJsYWNrLzIwIHRvLXRyYW5zcGFyZW50IG9wYWNpdHktNjBcXFwiPjwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgYm90dG9tLTMgcmlnaHQtMyBsZWZ0LTNcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC13aGl0ZSBmb250LWJsYWNrIHRleHQtWzEwcHhdIHNtOnRleHQteHMgbGluZS1jbGFtcC0xXFxcIj57di50aXRsZX08L3A+XFxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICkpfVxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICl9XFxuXFxuICAgICAgICAgIHtmaWx0ZXJlZEJvb2tzLmxlbmd0aCA+IDAgJiYgKFxcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTZcXFwiPlxcbiAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cXFwidGV4dC14bCBmb250LWJsYWNrIHVwcGVyY2FzZSBib3JkZXItci00IGJvcmRlci1yZWQtNjAwIHByLTQgdGV4dC13aGl0ZVxcXCI+e3Qubm92ZWxzfTwvaDM+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBncmlkLWNvbHMtMiBzbTpncmlkLWNvbHMtMyBtZDpncmlkLWNvbHMtNCBsZzpncmlkLWNvbHMtNSBnYXAtNFxcXCI+XFxuICAgICAgICAgICAgICAgIHtmaWx0ZXJlZEJvb2tzLm1hcChiID0+IChcXG4gICAgICAgICAgICAgICAgICA8ZGl2IGtleT17Yi5pZH0gb25DbGljaz17KCkgPT4geyBzZXRTZWxlY3RlZE1lZGlhKGIpOyBzZXRWaWV3KCdub3ZlbHMnKTsgd2luZG93LnNjcm9sbFRvKHt0b3A6MCwgYmVoYXZpb3I6J3Ntb290aCd9KTsgfX0gY2xhc3NOYW1lPVxcXCJncm91cCBjdXJzb3ItcG9pbnRlciBzcGFjZS15LTNcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFzcGVjdC1bMy80XSByb3VuZGVkLTJ4bCBvdmVyZmxvdy1oaWRkZW4gYm9yZGVyIGJvcmRlci13aGl0ZS8xMCByZWxhdGl2ZSBzaGFkb3ctMnhsIHRyYW5zaXRpb24tYWxsIGR1cmF0aW9uLTUwMCBncm91cC1ob3ZlcjpzY2FsZS1bMS4wMl0gZ3JvdXAtaG92ZXI6Ym9yZGVyLXJlZC02MDAvNTBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz17Yi50aHVtYm5haWxVcmx9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBvYmplY3QtY292ZXIgdHJhbnNpdGlvbi10cmFuc2Zvcm0gZHVyYXRpb24tNzAwIGdyb3VwLWhvdmVyOnNjYWxlLTExMFxcXCIgcmVmZXJyZXJQb2xpY3k9XFxcIm5vLXJlZmVycmVyXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgaW5zZXQtMCBiZy1ncmFkaWVudC10by10IGZyb20tYmxhY2sgdmlhLWJsYWNrLzIwIHRvLXRyYW5zcGFyZW50IG9wYWNpdHktODBcXFwiPjwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgYm90dG9tLTMgcmlnaHQtMyBsZWZ0LTNcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC13aGl0ZSBmb250LWJsYWNrIHRleHQtWzEwcHhdIHNtOnRleHQteHMgbGluZS1jbGFtcC0yIGxlYWRpbmctdGlnaHRcXFwiPntiLnRpdGxlfTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgKSl9XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgKX1cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgICl9XFxuICAgIDwvZGl2PlxcbiAgKTtcXG59O1xcblxcbmNvbnN0IFNlYXNvblZpZXcgPSAoKSA9PiB7XFxuICBjb25zdCB7IHQsIHNlbGVjdGVkU2Vhc29uLCB2aWRlb3MsIHNldFNlbGVjdGVkTWVkaWEsIHNldFZpZXcgfSA9IHVzZUNvbnRleHQoQXBwQ29udGV4dCk7XFxuICBpZiAoIXNlbGVjdGVkU2Vhc29uKSByZXR1cm4gbnVsbDtcXG5cXG4gIGNvbnN0IHNlYXNvblZpZGVvcyA9IHZpZGVvcy5maWx0ZXIodiA9PiBzZWxlY3RlZFNlYXNvbi52aWRlb0lkcy5pbmNsdWRlcyh2LmlkKSk7XFxuXFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctN3hsIG14LWF1dG8gc3BhY2UteS0xMiBwYi0zMiBwdC00IHB4LTIgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInJlbGF0aXZlIGgtWzQwdmhdIHNtOmgtWzYwdmhdIHJvdW5kZWQtWzNyZW1dIHNtOnJvdW5kZWQtWzVyZW1dIG92ZXJmbG93LWhpZGRlbiBib3JkZXItMiBib3JkZXItd2hpdGUvMTAgc2hhZG93LTJ4bFxcXCI+XFxuICAgICAgICAgIDxpbWcgc3JjPXtzZWxlY3RlZFNlYXNvbi50aHVtYm5haWxVcmx9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBvYmplY3QtY292ZXJcXFwiIHJlZmVycmVyUG9saWN5PVxcXCJuby1yZWZlcnJlclxcXCIgLz5cXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFic29sdXRlIGluc2V0LTAgYmctZ3JhZGllbnQtdG8tdCBmcm9tLWJsYWNrIHZpYS1ibGFjay80MCB0by10cmFuc3BhcmVudFxcXCI+PC9kaXY+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJhYnNvbHV0ZSBib3R0b20tMTAgcmlnaHQtMTAgbGVmdC0xMCBzcGFjZS15LTRcXFwiPlxcbiAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTNcXFwiPlxcbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XFxcImJnLXJlZC02MDAgdGV4dC13aGl0ZSBweC00IHB5LTEgcm91bmRlZC1mdWxsIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHNoYWRvdy1sZyBzaGFkb3ctcmVkLTYwMC8yMFxcXCI+e3NlbGVjdGVkU2Vhc29uLmNhdGVnb3J5ID09PSAnc3VwZXInID8gdC5lbGl0ZSA6IHQuZnJlZX08L3NwYW4+XFxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvMTAgYmFja2Ryb3AtYmx1ci1tZCB0ZXh0LXdoaXRlIHB4LTQgcHktMSByb3VuZGVkLWZ1bGwgdGV4dC1bMTBweF0gZm9udC1ibGFjayB1cHBlcmNhc2UgYm9yZGVyIGJvcmRlci13aGl0ZS8xMFxcXCI+e3NlYXNvblZpZGVvcy5sZW5ndGh9IHt0LnZpZGVvc308L3NwYW4+XFxuICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICA8aDEgY2xhc3NOYW1lPVxcXCJ0ZXh0LTR4bCBzbTp0ZXh0LTd4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgbGVhZGluZy10aWdodFxcXCI+e3NlbGVjdGVkU2Vhc29uLnRpdGxlfTwvaDE+XFxuICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTMwMCB0ZXh0LXNtIHNtOnRleHQtbGcgbWF4LXctM3hsIGxpbmUtY2xhbXAtMyBsZWFkaW5nLXJlbGF4ZWRcXFwiPntzZWxlY3RlZFNlYXNvbi5kZXNjcmlwdGlvbn08L3A+XFxuICAgICAgICAgIDwvZGl2PlxcbiAgICAgICA8L2Rpdj5cXG5cXG4gICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMTBcXFwiPlxcbiAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LTJ4bCBmb250LWJsYWNrIHVwcGVyY2FzZSBib3JkZXItci00IGJvcmRlci1yZWQtNjAwIHByLTQgdGV4dC13aGl0ZVxcXCI+e3QudmlkZW9zfTwvaDM+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdyaWQtY29scy0yIHNtOmdyaWQtY29scy0zIG1kOmdyaWQtY29scy00IGxnOmdyaWQtY29scy01IGdhcC02XFxcIj5cXG4gICAgICAgICAgICAge3NlYXNvblZpZGVvcy5tYXAoKHYsIGlkeCkgPT4gKFxcbiAgICAgICAgICAgICAgIDxkaXYga2V5PXt2LmlkfSBvbkNsaWNrPXsoKSA9PiB7IHNldFNlbGVjdGVkTWVkaWEodik7IHNldFZpZXcoJ2hvbWUnKTsgd2luZG93LnNjcm9sbFRvKHt0b3A6MCwgYmVoYXZpb3I6J3Ntb290aCd9KTsgfX0gY2xhc3NOYW1lPVxcXCJncm91cCBjdXJzb3ItcG9pbnRlciBzcGFjZS15LTRcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJhc3BlY3QtdmlkZW8gcm91bmRlZC0zeGwgb3ZlcmZsb3ctaGlkZGVuIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcmVsYXRpdmUgc2hhZG93LTJ4bCB0cmFuc2l0aW9uLWFsbCBkdXJhdGlvbi01MDAgZ3JvdXAtaG92ZXI6c2NhbGUtWzEuMDVdIGdyb3VwLWhvdmVyOmJvcmRlci1yZWQtNjAwLzUwXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPXt2LnRodW1ibmFpbFVybH0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgaC1mdWxsIG9iamVjdC1jb3ZlciB0cmFuc2l0aW9uLXRyYW5zZm9ybSBkdXJhdGlvbi03MDAgZ3JvdXAtaG92ZXI6c2NhbGUtMTEwXFxcIiByZWZlcnJlclBvbGljeT1cXFwibm8tcmVmZXJyZXJcXFwiIC8+XFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgaW5zZXQtMCBiZy1ncmFkaWVudC10by10IGZyb20tYmxhY2sgdmlhLWJsYWNrLzIwIHRvLXRyYW5zcGFyZW50IG9wYWNpdHktNjBcXFwiPjwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFic29sdXRlIHRvcC0zIHJpZ2h0LTMgdy04IGgtOCBiZy1yZWQtNjAwIHJvdW5kZWQtZnVsbCBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciB0ZXh0LXdoaXRlIGZvbnQtYmxhY2sgdGV4dC14cyBzaGFkb3ctbGdcXFwiPntpZHggKyAxfTwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFic29sdXRlIGluc2V0LTAgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgb3BhY2l0eS0wIGdyb3VwLWhvdmVyOm9wYWNpdHktMTAwIHRyYW5zaXRpb24tb3BhY2l0eVxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwidy0xMiBoLTEyIGJnLXJlZC02MDAgcm91bmRlZC1mdWxsIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIHRleHQtd2hpdGUgc2hhZG93LTJ4bCBzY2FsZS03NSBncm91cC1ob3ZlcjpzY2FsZS0xMDAgdHJhbnNpdGlvbi10cmFuc2Zvcm1cXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPFBsYXkgc2l6ZT17MjR9IGZpbGw9XFxcImN1cnJlbnRDb2xvclxcXCIgLz5cXG4gICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXdoaXRlIGZvbnQtYmxhY2sgdGV4dC14cyBzbTp0ZXh0LXNtIGxpbmUtY2xhbXAtMiBweC0yIGdyb3VwLWhvdmVyOnRleHQtcmVkLTUwMCB0cmFuc2l0aW9uLWNvbG9yc1xcXCI+e3YudGl0bGV9PC9wPlxcbiAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICApKX1cXG4gICAgICAgICAgPC9kaXY+XFxuICAgICAgIDwvZGl2PlxcbiAgICA8L2Rpdj5cXG4gICk7XFxufTtcXG5cXG5jb25zdCBNZWRpYVJvdyA9ICh7IGxpc3QsIHRpdGxlLCBzZXRTZWxlY3RlZE1lZGlhLCB0LCB0eXBlID0gJ3ZpZGVvJyB9OiB7IGxpc3Q6IGFueVtdLCB0aXRsZTogc3RyaW5nLCBzZXRTZWxlY3RlZE1lZGlhOiBhbnksIHQ6IGFueSwgdHlwZT86ICd2aWRlbycgfCAnYm9vaycgfCAnc2Vhc29uJyB9KSA9PiB7XFxuICBjb25zdCB7IHNldFZpZXcsIHNldFNlbGVjdGVkU2Vhc29uIH0gPSB1c2VDb250ZXh0KEFwcENvbnRleHQpO1xcbiAgaWYgKGxpc3QubGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcXG4gIHJldHVybiAoXFxuICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTQgc206c3BhY2UteS02IGFuaW1hdGUtZmFkZS1pbiBweC0xXFxcIj5cXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgc206Z2FwLTNcXFwiPlxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInctMSBoLTYgc206aC04IGJnLXJlZC02MDAgcm91bmRlZC1mdWxsIHNoYWRvdy1bMF8wXzEwcHhfcmdiYSgyMzksNjgsNjgsMC41KV1cXFwiPjwvZGl2PlxcbiAgICAgICAgPGgyIGNsYXNzTmFtZT1cXFwidGV4dC1zbSBzbTp0ZXh0LTJ4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgdXBwZXJjYXNlIHRyYWNraW5nLXRpZ2h0XFxcIj57dGl0bGV9PC9oMj5cXG4gICAgICA8L2Rpdj5cXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBncmlkLWNvbHMtMyBnYXAtMiBzbTpnYXAtNFxcXCI+XFxuICAgICAgICB7bGlzdC5tYXAoKGl0ZW0pID0+IChcXG4gICAgICAgICAgPGRpdiBrZXk9e2l0ZW0uaWR9IG9uQ2xpY2s9eygpID0+IHtcXG4gICAgICAgICAgICBpZiAodHlwZSA9PT0gJ3NlYXNvbicpIHtcXG4gICAgICAgICAgICAgIHNldFNlbGVjdGVkU2Vhc29uKGl0ZW0pO1xcbiAgICAgICAgICAgICAgc2V0Vmlldygnc2Vhc29uLXZpZXcnKTtcXG4gICAgICAgICAgICB9IGVsc2Uge1xcbiAgICAgICAgICAgICAgc2V0U2VsZWN0ZWRNZWRpYShpdGVtKTtcXG4gICAgICAgICAgICB9XFxuICAgICAgICAgIH19IGNsYXNzTmFtZT1cXFwiYmctYmxhY2svNDAgYmFja2Ryb3AtYmx1ci0zeGwgcm91bmRlZC1sZyBzbTpyb3VuZGVkLTJ4bCBib3JkZXIgYm9yZGVyLXdoaXRlLzUgb3ZlcmZsb3ctaGlkZGVuIGdyb3VwIGN1cnNvci1wb2ludGVyIGhvdmVyOmJvcmRlci1yZWQtNjAwLzMwIHRyYW5zaXRpb24tYWxsIHNoYWRvdy14bCBhY3RpdmU6c2NhbGUtOTVcXFwiPlxcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPXtgcmVsYXRpdmUgb3ZlcmZsb3ctaGlkZGVuICR7dHlwZSA9PT0gJ3ZpZGVvJyA/ICdhc3BlY3QtdmlkZW8nIDogJ2FzcGVjdC1bMy80XSd9YH0+XFxuICAgICAgICAgICAgICAgPGltZyBzcmM9e2l0ZW0udGh1bWJuYWlsVXJsIHx8IExPR09fVVJMfSBjbGFzc05hbWU9XFxcInctZnVsbCBoLWZ1bGwgb2JqZWN0LWNvdmVyIGdyb3VwLWhvdmVyOnNjYWxlLTExMCB0cmFuc2l0aW9uLXRyYW5zZm9ybSBkdXJhdGlvbi03MDBcXFwiIGxvYWRpbmc9XFxcImxhenlcXFwiIC8+XFxuICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImFic29sdXRlIGluc2V0LTAgYmctZ3JhZGllbnQtdG8tdCBmcm9tLWJsYWNrLzgwIHRvLXRyYW5zcGFyZW50IGZsZXggaXRlbXMtZW5kIHAtMSBzbTpwLTNcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxQbGF5IGNsYXNzTmFtZT1cXFwidGV4dC13aGl0ZSBncm91cC1ob3Zlcjp0ZXh0LXJlZC01MDAgdHJhbnNpdGlvbi1jb2xvcnMgdy0zIGgtMyBzbTp3LTYgc206aC02XFxcIiAvPlxcbiAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgIHt0eXBlID09PSAnc2Vhc29uJyAmJiAoXFxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYWJzb2x1dGUgdG9wLTIgcmlnaHQtMiBiZy1yZWQtNjAwIHRleHQtd2hpdGUgcHgtMiBweS0wLjUgcm91bmRlZC1mdWxsIHRleHQtWzZweF0gc206dGV4dC1bOHB4XSBmb250LWJsYWNrIHVwcGVyY2FzZSBzaGFkb3ctbGdcXFwiPlxcbiAgICAgICAgICAgICAgICAgICB7aXRlbS52aWRlb0lkcy5sZW5ndGh9IHt0LnZpZGVvc31cXG4gICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInAtMS41IHNtOnAtM1xcXCI+XFxuICAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cXFwiZm9udC1ibGFjayB0ZXh0LXdoaXRlIHRleHQtWzdweF0gc206dGV4dC14cyBsaW5lLWNsYW1wLTEgZ3JvdXAtaG92ZXI6dGV4dC1yZWQtNTAwIHRyYW5zaXRpb24tY29sb3JzXFxcIj57aXRlbS50aXRsZX08L2gzPlxcbiAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICkpfVxcbiAgICAgIDwvZGl2PlxcbiAgICA8L2Rpdj5cXG4gICk7XFxufTtcXG5cXG5jb25zdCBGb3J1bVZpZXcgPSAoKSA9PiB7XFxuICBjb25zdCB7IHVzZXIsIHQsIGlzQWRtaW4gfSA9IHVzZUNvbnRleHQoQXBwQ29udGV4dCk7XFxuICBjb25zdCBbbWVzc2FnZXMsIHNldE1lc3NhZ2VzXSA9IHVzZVN0YXRlPEZvcnVtTWVzc2FnZVtdPihbXSk7XFxuICBjb25zdCBbdGV4dCwgc2V0VGV4dF0gPSB1c2VTdGF0ZShcXFwiXFxcIik7XFxuICBjb25zdCBbcmVwbHlUbywgc2V0UmVwbHlUb10gPSB1c2VTdGF0ZTxhbnk+KG51bGwpO1xcbiAgY29uc3QgW2lzU2VuZGluZywgc2V0SXNTZW5kaW5nXSA9IHVzZVN0YXRlKGZhbHNlKTtcXG4gIGNvbnN0IFtpc1N1YnNjcmliZWQsIHNldElzU3Vic2NyaWJlZF0gPSB1c2VTdGF0ZShmYWxzZSk7XFxuICBjb25zdCBzY3JvbGxSZWYgPSB1c2VSZWY8SFRNTERpdkVsZW1lbnQ+KG51bGwpO1xcblxcbiAgdXNlRWZmZWN0KCgpID0+IHtcXG4gICAgaWYgKHVzZXIpIHtcXG4gICAgICBzZXRJc1N1YnNjcmliZWQodXNlci5pc1N1YnNjcmliZWQgfHwgaXNBZG1pbik7XFxuICAgIH1cXG4gIH0sIFt1c2VyLCBpc0FkbWluXSk7XFxuXFxuICB1c2VFZmZlY3QoKCkgPT4ge1xcbiAgICBpZiAoIWlzU3Vic2NyaWJlZCkgcmV0dXJuO1xcbiAgICBjb25zdCBxID0gcXVlcnkoY29sbGVjdGlvbihkYiwgJ2ZvcnVtX21lc3NhZ2VzJyksIG9yZGVyQnkoJ3RpbWVzdGFtcCcsICdhc2MnKSwgbGltaXQoMTAwKSk7XFxuICAgIHJldHVybiBvblNuYXBzaG90KHEsIChzKSA9PiBzZXRNZXNzYWdlcyhzLmRvY3MubWFwKGQgPT4gKHsgaWQ6IGQuaWQsIC4uLmQuZGF0YSgpIH0gYXMgRm9ydW1NZXNzYWdlKSkpKTtcXG4gIH0sIFtpc1N1YnNjcmliZWRdKTtcXG5cXG4gIHVzZUVmZmVjdCgoKSA9PiB7XFxuICAgIHNjcm9sbFJlZi5jdXJyZW50Py5zY3JvbGxUbyh7IHRvcDogc2Nyb2xsUmVmLmN1cnJlbnQuc2Nyb2xsSGVpZ2h0LCBiZWhhdmlvcjogJ3Ntb290aCcgfSk7XFxuICB9LCBbbWVzc2FnZXNdKTtcXG5cXG4gIGlmICghaXNTdWJzY3JpYmVkKSB7XFxuICAgIHJldHVybiAoXFxuICAgICAgPGRpdiBjbGFzc05hbWU9XFxcIm1heC13LTR4bCBteC1hdXRvIG10LTIwIHAtMTAgZ2xhc3MtZWZmZWN0IHJvdW5kZWQtWzNyZW1dIGJvcmRlciBib3JkZXItd2hpdGUvMTAgdGV4dC1jZW50ZXIgc3BhY2UteS02IGFuaW1hdGUtZmFkZS1pblxcXCI+XFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwidy0yNCBoLTI0IGJnLXJlZC02MDAvMjAgcm91bmRlZC1mdWxsIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIG14LWF1dG8gYm9yZGVyIGJvcmRlci1yZWQtNjAwLzMwXFxcIj5cXG4gICAgICAgICAgPExvY2sgc2l6ZT17NDB9IGNsYXNzTmFtZT1cXFwidGV4dC1yZWQtNjAwXFxcIiAvPlxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LTN4bCBmb250LWJsYWNrIHRleHQtd2hpdGVcXFwiPnt0LmZvcnVtTG9ja2VkfTwvaDI+XFxuICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtZ3JheS00MDAgdGV4dC1zbSBsZWFkaW5nLXJlbGF4ZWRcXFwiPnt0LnN1YnNjcmliZVByb21wdH08L3A+XFxuICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHdpbmRvdy5sb2NhdGlvbi5ocmVmID0gJyNwbGFucyd9IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMCB0ZXh0LXdoaXRlIHB4LTEwIHB5LTQgcm91bmRlZC0yeGwgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC14cyBzaGFkb3cteGwgc2hhZG93LXJlZC02MDAvMjAgaG92ZXI6c2NhbGUtMTA1IHRyYW5zaXRpb24tYWxsXFxcIj5cXG4gICAgICAgICAge3Quc3Vic2NyaWJlTm93fVxcbiAgICAgICAgPC9idXR0b24+XFxuICAgICAgPC9kaXY+XFxuICAgICk7XFxuICB9XFxuXFxuICBjb25zdCBzZW5kTWVzc2FnZSA9IGFzeW5jICgpID0+IHtcXG4gICAgaWYgKCF0ZXh0LnRyaW0oKSB8fCAhdXNlciB8fCBpc1NlbmRpbmcpIHJldHVybjtcXG4gICAgaWYgKCF1c2VyLmlzU3Vic2NyaWJlZCAmJiAhaXNBZG1pbikgeyBcXG4gICAgICBhbGVydChcXFwi2YfYsNinINin2YTZhdis2YTYsyDZhdiu2LXYtSDZhNmE2LnZhdin2YTZgtipINin2YTZhdi02KrYsdmD2YrZhiDZgdmC2LcuINmK2LHYrNmJINiq2YHYudmK2YQg2KfYtNiq2LHYp9mD2YMg2YTZhNin2YbYttmF2KfZhSFcXFwiKTsgXFxuICAgICAgcmV0dXJuOyBcXG4gICAgfVxcbiAgICBpZiAodXNlci5pc011dGVkKSB7IGFsZXJ0KFxcXCLZhNmC2K8g2KrZhSDZg9iq2YXZgyDZhdmGINmC2KjZhCDYp9mE2KXYr9in2LHYqS5cXFwiKTsgcmV0dXJuOyB9XFxuICAgIFxcbiAgICBzZXRJc1NlbmRpbmcodHJ1ZSk7XFxuICAgIHRyeSB7XFxuICAgICAgYXdhaXQgYWRkRG9jKGNvbGxlY3Rpb24oZGIsICdmb3J1bV9tZXNzYWdlcycpLCB7XFxuICAgICAgICB1c2VySWQ6IHVzZXIuaWQsIHVzZXJOYW1lOiB1c2VyLm5hbWUsIHVzZXJQaG90bzogdXNlci5waG90b1VybCxcXG4gICAgICAgIHRleHQ6IHRleHQsIHRpbWVzdGFtcDogRGF0ZS5ub3coKSwgaXNBZG1pbjogaXNBZG1pbixcXG4gICAgICAgIHJlcGx5VG86IHJlcGx5VG8gPyB7IGlkOiByZXBseVRvLmlkLCB1c2VyTmFtZTogcmVwbHlUby51c2VyTmFtZSwgdGV4dDogcmVwbHlUby50ZXh0IH0gOiBudWxsXFxuICAgICAgfSk7XFxuICAgICAgc2V0VGV4dChcXFwiXFxcIik7IHNldFJlcGx5VG8obnVsbCk7XFxuICAgIH0gY2F0Y2ggKGVycm9yKSB7XFxuICAgICAgY29uc29sZS5lcnJvcihcXFwiRXJyb3Igc2VuZGluZyBtZXNzYWdlOlxcXCIsIGVycm9yKTtcXG4gICAgICBhbGVydChcXFwi2K3Yr9irINiu2LfYoyDYo9ir2YbYp9ihINil2LHYs9in2YQg2KfZhNix2LPYp9mE2KkuINmK2LHYrNmJINin2YTZhdit2KfZiNmE2Kkg2YXYsdipINij2K7YsdmJLlxcXCIpO1xcbiAgICB9IGZpbmFsbHkge1xcbiAgICAgIHNldElzU2VuZGluZyhmYWxzZSk7XFxuICAgIH1cXG4gIH07XFxuXFxuICBjb25zdCBkZWxldGVNc2cgPSBhc3luYyAoaWQ6IHN0cmluZywgYXV0aG9ySWQ6IHN0cmluZykgPT4ge1xcbiAgICBpZiAoaXNBZG1pbiB8fCBhdXRob3JJZCA9PT0gdXNlci5pZCkge1xcbiAgICAgICBpZiAod2luZG93LmNvbmZpcm0oXFxcItit2LDZgSDZh9iw2Ycg2KfZhNix2LPYp9mE2KnYn1xcXCIpKSBhd2FpdCBkZWxldGVEb2MoZG9jKGRiLCAnZm9ydW1fbWVzc2FnZXMnLCBpZCkpO1xcbiAgICB9XFxuICB9O1xcblxcbiAgY29uc3QgZWRpdE1zZyA9IGFzeW5jIChpZDogc3RyaW5nLCBhdXRob3JJZDogc3RyaW5nLCBvbGRUZXh0OiBzdHJpbmcpID0+IHtcXG4gICAgaWYgKGF1dGhvcklkICE9PSB1c2VyLmlkKSByZXR1cm47XFxuICAgIGNvbnN0IG5ld1RleHQgPSBwcm9tcHQoXFxcItiq2LnYr9mK2YQg2KfZhNix2LPYp9mE2Kk6XFxcIiwgb2xkVGV4dCk7XFxuICAgIGlmIChuZXdUZXh0ICYmIG5ld1RleHQgIT09IG9sZFRleHQpIHtcXG4gICAgICAgYXdhaXQgdXBkYXRlRG9jKGRvYyhkYiwgJ2ZvcnVtX21lc3NhZ2VzJywgaWQpLCB7IHRleHQ6IG5ld1RleHQgfSk7XFxuICAgIH1cXG4gIH07XFxuXFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctNHhsIG14LWF1dG8gaC1bNjV2aF0gc206aC1bNzB2aF0gZmxleCBmbGV4LWNvbCBiZy1ibGFjay80MCBiYWNrZHJvcC1ibHVyLTN4bCByb3VuZGVkLVsycmVtXSBzbTpyb3VuZGVkLVszcmVtXSBib3JkZXIgYm9yZGVyLXdoaXRlLzUgb3ZlcmZsb3ctaGlkZGVuIHNoYWRvdy0yeGwgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicC00IHNtOnAtOCBib3JkZXItYiBib3JkZXItd2hpdGUvNSBmbGV4IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1jZW50ZXIgYmctd2hpdGUvWzAuMDJdXFxcIj5cXG4gICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LWxnIHNtOnRleHQtMnhsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiBzbTpnYXAtM1xcXCI+PE1lc3NhZ2VTcXVhcmUgY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC02MDBcXFwiLz4ge3QuZm9ydW19PC9oMj5cXG4gICAgICAgICB7cmVwbHlUbyAmJiAoXFxuICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMC8xMCBib3JkZXIgYm9yZGVyLXJlZC02MDAvMjAgcHgtMiBweS0xIHJvdW5kZWQtbGcgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1bOHB4XSBzbTp0ZXh0LVsxMHB4XSB0ZXh0LXJlZC01MDAgZm9udC1ibGFjayB1cHBlcmNhc2UgdHJ1bmNhdGUgbWF4LXctWzgwcHhdXFxcIj57dC5yZXBseVRvfToge3JlcGx5VG8udXNlck5hbWV9PC9zcGFuPlxcbiAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXRSZXBseVRvKG51bGwpfSBjbGFzc05hbWU9XFxcInRleHQtd2hpdGVcXFwiPjxYIHNpemU9ezEwfS8+PC9idXR0b24+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICApfVxcbiAgICAgIDwvZGl2PlxcbiAgICAgIDxkaXYgcmVmPXtzY3JvbGxSZWZ9IGNsYXNzTmFtZT1cXFwiZmxleC0xIG92ZXJmbG93LXktYXV0byBwLTQgc206cC04IHNwYWNlLXktNCBzbTpzcGFjZS15LTYgc2Nyb2xsYmFyLWhpZGVcXFwiPlxcbiAgICAgICAgIHttZXNzYWdlcy5sZW5ndGggPT09IDAgPyAoXFxuICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiaC1mdWxsIGZsZXggZmxleC1jb2wgaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIHRleHQtZ3JheS02MDAgc3BhY2UteS00XFxcIj5cXG4gICAgICAgICAgICAgIDxNZXNzYWdlQ2lyY2xlIHNpemU9ezQwfSBjbGFzc05hbWU9XFxcImFuaW1hdGUtcHVsc2VcXFwiIC8+XFxuICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtWzEwcHhdIHRyYWNraW5nLXdpZGVzdFxcXCI+e3Qubm9NZXNzYWdlc308L3A+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICApIDogbWVzc2FnZXMubWFwKChtKSA9PiAoXFxuICAgICAgICAgICA8ZGl2IGtleT17bS5pZH0gY2xhc3NOYW1lPXtgZmxleCBnYXAtMiBzbTpnYXAtNCAke20udXNlcklkID09PSB1c2VyPy5pZCA/ICdmbGV4LXJvdy1yZXZlcnNlJyA6ICcnfSBhbmltYXRlLWZhZGUtaW5gfT5cXG4gICAgICAgICAgICAgIDxpbWcgc3JjPXttLnVzZXJQaG90b30gY2xhc3NOYW1lPVxcXCJ3LTggaC04IHNtOnctMTAgc206aC0xMCByb3VuZGVkLWxnIG9iamVjdC1jb3ZlciBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHNocmluay0wXFxcIiAvPlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9e2BtYXgtdy1bODUlXSBzbTptYXgtdy1bNzAlXSBzcGFjZS15LTEgc206c3BhY2UteS0yICR7bS51c2VySWQgPT09IHVzZXI/LmlkID8gJ2l0ZW1zLWVuZCcgOiAnJ31gfT5cXG4gICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPXtgZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgJHttLnVzZXJJZCA9PT0gdXNlcj8uaWQgPyAnZmxleC1yb3ctcmV2ZXJzZScgOiAnJ31gfT5cXG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1bOHB4XSBzbTp0ZXh0LVsxMHB4XSBmb250LWJsYWNrIHRleHQtZ3JheS01MDAgdXBwZXJjYXNlXFxcIj57bS51c2VyTmFtZX08L3NwYW4+XFxuICAgICAgICAgICAgICAgICAgICB7bS5pc0FkbWluICYmIDxTaGllbGRDaGVjayBzaXplPXsxMH0gY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC02MDBcXFwiIC8+fVxcbiAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICB7bS5yZXBseVRvICYmIChcXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGJvcmRlci1yLTIgYm9yZGVyLXJlZC02MDAgcC0yIHJvdW5kZWQtbGcgdGV4dC1bOXB4XSB0ZXh0LWdyYXktNTAwIGl0YWxpY1xcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdGV4dC1yZWQtNTAwIGJsb2NrIG1iLTFcXFwiPnttLnJlcGx5VG8udXNlck5hbWV9PC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJsaW5lLWNsYW1wLTFcXFwiPnttLnJlcGx5VG8udGV4dH08L3A+XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicmVsYXRpdmUgZ3JvdXBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICA8ZGl2IG9uQ2xpY2s9eygpID0+IHNldFJlcGx5VG8obSl9IGNsYXNzTmFtZT17YHAtMyBzbTpwLTQgcm91bmRlZC0yeGwgY3Vyc29yLXBvaW50ZXIgaG92ZXI6c2NhbGUtWzEuMDFdIHRyYW5zaXRpb24tYWxsICR7bS51c2VySWQgPT09IHVzZXI/LmlkID8gJ2JnLXJlZC02MDAgdGV4dC13aGl0ZSByb3VuZGVkLXRyLW5vbmUgc2hhZG93LWxnJyA6ICdiZy13aGl0ZS81IHRleHQtZ3JheS0zMDAgcm91bmRlZC10bC1ub25lIGJvcmRlciBib3JkZXItd2hpdGUvMTAgc2hhZG93LWxnJ31gfT5cXG4gICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhzIHNtOnRleHQtc20gZm9udC1tZWRpdW0gbGVhZGluZy1yZWxheGVkIGJyZWFrLXdvcmRzXFxcIj57bS50ZXh0fTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVs3cHhdIG9wYWNpdHktNDAgbXQtMSBmb250LWJsYWNrIHVwcGVyY2FzZVxcXCI+e25ldyBEYXRlKG0udGltZXN0YW1wKS50b0xvY2FsZVRpbWVTdHJpbmcoW10sIHtob3VyOiAnMi1kaWdpdCcsIG1pbnV0ZTonMi1kaWdpdCd9KX08L3A+XFxuICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT17YGFic29sdXRlIHRvcC0wIGZsZXggZ2FwLTEgb3BhY2l0eS0wIGdyb3VwLWhvdmVyOm9wYWNpdHktMTAwIHRyYW5zaXRpb24tYWxsICR7bS51c2VySWQgPT09IHVzZXI/LmlkID8gJy1yaWdodC0xMicgOiAnLWxlZnQtMTInfWB9PlxcbiAgICAgICAgICAgICAgICAgICAgICB7KGlzQWRtaW4gfHwgbS51c2VySWQgPT09IHVzZXI/LmlkKSAmJiAoXFxuICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBkZWxldGVNc2cobS5pZCwgbS51c2VySWQpfSBjbGFzc05hbWU9XFxcInAtMS41IGJnLXJlZC02MDAvMjAgdGV4dC1yZWQtNTAwIHJvdW5kZWQtbGdcXFwiPjxUcmFzaDIgc2l6ZT17MTJ9Lz48L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAgICAgICAgKX1cXG4gICAgICAgICAgICAgICAgICAgICAge20udXNlcklkID09PSB1c2VyPy5pZCAmJiAoXFxuICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBlZGl0TXNnKG0uaWQsIG0udXNlcklkLCBtLnRleHQgfHwgJycpfSBjbGFzc05hbWU9XFxcInAtMS41IGJnLWJsdWUtNjAwLzIwIHRleHQtYmx1ZS01MDAgcm91bmRlZC1sZ1xcXCI+PEVkaXQzIHNpemU9ezEyfS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0UmVwbHlUbyhtKX0gY2xhc3NOYW1lPVxcXCJwLTEuNSBiZy1ncmVlbi02MDAvMjAgdGV4dC1ncmVlbi01MDAgcm91bmRlZC1sZ1xcXCI+PFJlcGx5IHNpemU9ezEyfS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICkpfVxcbiAgICAgIDwvZGl2PlxcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJwLTMgc206cC02IGJnLWJsYWNrLzQwIGJvcmRlci10IGJvcmRlci13aGl0ZS81XFxcIj5cXG4gICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtMiBpdGVtcy1jZW50ZXIgYmctd2hpdGUvNSBwLTEuNSBzbTpwLTIgcm91bmRlZC14bCBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIGZvY3VzLXdpdGhpbjpib3JkZXItcmVkLTYwMCB0cmFuc2l0aW9uLWNvbG9yc1xcXCI+XFxuICAgICAgICAgICAgPGlucHV0IHZhbHVlPXt0ZXh0fSBvbkNoYW5nZT17KGUpID0+IHNldFRleHQoZS50YXJnZXQudmFsdWUpfSBkaXNhYmxlZD17aXNTZW5kaW5nfSBvbktleURvd249e2UgPT4gZS5rZXkgPT09ICdFbnRlcicgJiYgc2VuZE1lc3NhZ2UoKX0gcGxhY2Vob2xkZXI9e3QuZm9ydW1QbGFjZWhvbGRlcn0gY2xhc3NOYW1lPVxcXCJmbGV4LTEgYmctdHJhbnNwYXJlbnQgYm9yZGVyLW5vbmUgb3V0bGluZS1ub25lIHAtMS41IHNtOnAtMyB0ZXh0LXhzIHNtOnRleHQtc20gdGV4dC13aGl0ZSBkaXNhYmxlZDpvcGFjaXR5LTUwXFxcIiAvPlxcbiAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17c2VuZE1lc3NhZ2V9IGRpc2FibGVkPXtpc1NlbmRpbmd9IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMCBwLTIgc206cC0zIHJvdW5kZWQtbGcgaG92ZXI6c2NhbGUtMTA1IGFjdGl2ZTpzY2FsZS05NSB0cmFuc2l0aW9uLWFsbCBzaGFkb3ctbGcgZGlzYWJsZWQ6b3BhY2l0eS01MCBkaXNhYmxlZDpzY2FsZS0xMDBcXFwiPlxcbiAgICAgICAgICAgICAgIHtpc1NlbmRpbmcgPyA8ZGl2IGNsYXNzTmFtZT1cXFwidy00IGgtNCBib3JkZXItMiBib3JkZXItd2hpdGUvMzAgYm9yZGVyLXQtd2hpdGUgcm91bmRlZC1mdWxsIGFuaW1hdGUtc3BpblxcXCI+PC9kaXY+IDogPFNlbmQgc2l6ZT17MTZ9IGNsYXNzTmFtZT1cXFwidGV4dC13aGl0ZVxcXCIgLz59XFxuICAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgPC9kaXY+XFxuICAgICAgPC9kaXY+XFxuICAgIDwvZGl2PlxcbiAgKTtcXG59O1xcblxcbmNvbnN0IFBvc3RWaWV3ID0gKHsgcG9zdCwgb25CYWNrLCB0IH06IHsgcG9zdDogUG9zdCwgb25CYWNrOiAoKSA9PiB2b2lkLCB0OiBhbnkgfSkgPT4ge1xcbiAgcmV0dXJuIChcXG4gICAgPGRpdiBjbGFzc05hbWU9XFxcIm1heC13LTV4bCBteC1hdXRvIHNwYWNlLXktOCBzbTpzcGFjZS15LTEyIGFuaW1hdGUtZmFkZS1pbiBwYi00MCBweC0xXFxcIj5cXG4gICAgICAgPGJ1dHRvbiBvbkNsaWNrPXtvbkJhY2t9IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgdGV4dC1ncmF5LTUwMCBob3Zlcjp0ZXh0LXdoaXRlIHRyYW5zaXRpb24tYWxsIHVwcGVyY2FzZSBmb250LWJsYWNrIHRleHQtWzEwcHhdIHNtOnRleHQteHNcXFwiPjxDaGV2cm9uTGVmdCBzaXplPXsxNH0vPiB7dC5iYWNrfTwvYnV0dG9uPlxcbiAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS02IHNtOnNwYWNlLXktOFxcXCI+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGZsZXgtY29sIHNtOmZsZXgtcm93IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1zdGFydCBzbTppdGVtcy1lbmQgYm9yZGVyLWIgYm9yZGVyLXdoaXRlLzUgcGItNiBzbTpwYi04IGdhcC00IHNtOmdhcC02XFxcIj5cXG4gICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMiBzbTpzcGFjZS15LTMgZmxleC0xXFxcIj5cXG4gICAgICAgICAgICAgICAgPGgxIGNsYXNzTmFtZT1cXFwidGV4dC0yeGwgc206dGV4dC02eGwgZm9udC1ibGFjayB0ZXh0LXdoaXRlIGxvZ28tdGV4dC1nbG93IGxlYWRpbmctdGlnaHQgYnJlYWstd29yZHNcXFwiPntwb3N0LnRpdGxlfTwvaDE+XFxuICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1yZWQtNTAwIGZvbnQtYmxhY2sgdGV4dC1bOHB4XSBzbTp0ZXh0LVsxMHB4XSB1cHBlcmNhc2UgdHJhY2tpbmctWzAuMmVtXSBzbTp0cmFja2luZy1bMC4zZW1dXFxcIj57cG9zdC5hZG1pbk5hbWV9IEAge25ldyBEYXRlKHBvc3QudGltZXN0YW1wKS50b0xvY2FsZVN0cmluZygpfTwvcD5cXG4gICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgIHtwb3N0LnNvdXJjZVVybCAmJiAoXFxuICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB3aW5kb3cub3Blbihwb3N0LnNvdXJjZVVybCwgJ19ibGFuaycpfSBjbGFzc05hbWU9XFxcImJnLXJlZC02MDAgdGV4dC13aGl0ZSBweC02IHB5LTMgcm91bmRlZC14bCBmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiB0ZXh0LVsxMHB4XSBmb250LWJsYWNrIHVwcGVyY2FzZSBzaGFkb3cteGwgYWN0aXZlOnNjYWxlLTk1XFxcIj5cXG4gICAgICAgICAgICAgICAgICA8RXh0ZXJuYWxMaW5rIHNpemU9ezE0fS8+IHt0LnZpZXdGcm9tU291cmNlfVxcbiAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICApfVxcbiAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ2FwLTYgc206Z2FwLTEwXFxcIj5cXG4gICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXNtIHNtOnRleHQteGwgdGV4dC1ncmF5LTMwMCBsZWFkaW5nLXJlbGF4ZWQgdGV4dC1qdXN0aWZ5IGJyZWFrLXdvcmRzIHdoaXRlc3BhY2UtcHJlLXdyYXBcXFwiPntwb3N0LmNvbnRlbnR9PC9wPlxcbiAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBncmlkLWNvbHMtMSBzbTpncmlkLWNvbHMtMiBnYXAtNCBzbTpnYXAtNlxcXCI+XFxuICAgICAgICAgICAgICAgIHtwb3N0LmltYWdlcyAmJiBwb3N0LmltYWdlcy5tYXAoKGltZywgaSkgPT4gKFxcbiAgICAgICAgICAgICAgICAgICA8ZGl2IGtleT17aX0gY2xhc3NOYW1lPVxcXCJyb3VuZGVkLTJ4bCBzbTpyb3VuZGVkLVszcmVtXSBvdmVyZmxvdy1oaWRkZW4gYm9yZGVyIGJvcmRlci13aGl0ZS81IHNoYWRvdy0yeGwgYmctYmxhY2svMjBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz17aW1nfSBjbGFzc05hbWU9XFxcInctZnVsbCBoLWF1dG8gb2JqZWN0LWNvdmVyIGhvdmVyOnNjYWxlLTEwNSB0cmFuc2l0aW9uLXRyYW5zZm9ybSBkdXJhdGlvbi0xMDAwXFxcIiBsb2FkaW5nPVxcXCJsYXp5XFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgKSl9XFxuICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgPC9kaXY+XFxuICAgIDwvZGl2PlxcbiAgKTtcXG59O1xcblxcbmNvbnN0IEV4dGVuc2l2ZUNvbnRlbnQgPSAoeyB0aXRsZSwgY29udGVudCB9OiB7IHRpdGxlOiBzdHJpbmcsIGNvbnRlbnQ6IHN0cmluZyB9KSA9PiB7XFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctNnhsIG14LWF1dG8gcHQtMTIgc3BhY2UteS0xMiBhbmltYXRlLWZhZGUtaW4gcHgtNCBwYi0yMFxcXCI+XFxuICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTQgdGV4dC1jZW50ZXJcXFwiPlxcbiAgICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LTN4bCBzbTp0ZXh0LTh4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgbG9nby10ZXh0LWdsb3cgdXBwZXJjYXNlIHRyYWNraW5nLXRpZ2h0ZXIgbGVhZGluZy10aWdodFxcXCI+e3RpdGxlfTwvaDI+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJ3LTIwIHNtOnctNDAgaC0xLjUgc206aC0yIGJnLXJlZC02MDAgbXgtYXV0byByb3VuZGVkLWZ1bGxcXFwiPjwvZGl2PlxcbiAgICAgICA8L2Rpdj5cXG4gICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImJnLWJsYWNrLzQwIGJhY2tkcm9wLWJsdXItM3hsIHAtNiBzbTpwLTIwIHJvdW5kZWQtWzJyZW1dIHNtOnJvdW5kZWQtWzVyZW1dIGJvcmRlciBib3JkZXItd2hpdGUvNSBzaGFkb3ctMnhsIGxlYWRpbmctbG9vc2UgdGV4dC14cyBzbTp0ZXh0LXhsIHRleHQtZ3JheS00MDAgc3BhY2UteS04IHRleHQtanVzdGlmeVxcXCI+XFxuICAgICAgICAgIHtjb250ZW50LnNwbGl0KCdcXFxcblxcXFxuJykubWFwKChwYXJhLCBpKSA9PiA8cCBrZXk9e2l9PntwYXJhfTwvcD4pfVxcbiAgICAgICA8L2Rpdj5cXG4gICAgPC9kaXY+XFxuICApO1xcbn07XFxuXFxuY29uc3QgU2lkZU1lbnUgPSAoKSA9PiB7XFxuICBjb25zdCB7IGlzTWVudU9wZW4sIHNldElzTWVudU9wZW4sIHQsIHNldFZpZXcsIHVzZXIsIGlzQWRtaW4sIGlzTG9nZ2VkLCBzZXRJc0xvZ2dlZCwgc2V0U2hvd0xvZ2luLCByZW1haW5pbmdNcyB9ID0gdXNlQ29udGV4dChBcHBDb250ZXh0KTtcXG4gIGlmICghaXNNZW51T3BlbikgcmV0dXJuIG51bGw7XFxuICBjb25zdCBmb3JtYXRUaW1lID0gKG1zOiBudW1iZXIpID0+IHtcXG4gICAgY29uc3QgcyA9IE1hdGguZmxvb3IobXMgLyAxMDAwKTtcXG4gICAgY29uc3QgZCA9IE1hdGguZmxvb3IocyAvIDg2NDAwKTtcXG4gICAgY29uc3QgaCA9IE1hdGguZmxvb3IoKHMgJSA4NjQwMCkgLyAzNjAwKTtcXG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3IoKHMgJSAzNjAwKSAvIDYwKTtcXG4gICAgY29uc3Qgc2VjID0gcyAlIDYwO1xcbiAgICByZXR1cm4gYCR7ZH0ke3QuZGF5c30gJHtofToke219OiR7c2VjfWA7XFxuICB9O1xcblxcbiAgcmV0dXJuIChcXG4gICAgPGRpdiBjbGFzc05hbWU9XFxcImZpeGVkIGluc2V0LTAgei1bNjAwXSBmbGV4IGp1c3RpZnktc3RhcnQgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZpeGVkIGluc2V0LTAgYmctYmxhY2svOTAgYmFja2Ryb3AtYmx1ci1tZFxcXCIgb25DbGljaz17KCkgPT4gc2V0SXNNZW51T3BlbihmYWxzZSl9PjwvZGl2PlxcbiAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicmVsYXRpdmUgdy1bODB2d10gc206dy05NiBoLWZ1bGwgYmctWyMwNTA1MDVdIGJvcmRlci1sIGJvcmRlci13aGl0ZS8xMCBzaGFkb3ctMnhsIHAtNiBzbTpwLTEwIGZsZXggZmxleC1jb2wgYW5pbWF0ZS1zbGlkZS1pbi1yaWdodFxcXCI+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1jZW50ZXIgbWItMTAgc206bWItMTZcXFwiPlxcbiAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTNcXFwiPlxcbiAgICAgICAgICAgICAgIDxpbWcgc3JjPXtMT0dPX1VSTH0gY2xhc3NOYW1lPVxcXCJ3LTEwIGgtMTAgc206dy0xNiBzbTpoLTE2IHJvdW5kZWQteGwgYm9yZGVyLTIgYm9yZGVyLXJlZC02MDAgc2hhZG93LTJ4bCBmaXJlLWdsb3dcXFwiIC8+XFxuICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVxcXCJmb250LWJsYWNrIHRleHQtc20gc206dGV4dC1sZyB0cmFja2luZy10aWdodGVyIGxvZ28tdGV4dC1nbG93IHVwcGVyY2FzZVxcXCI+QTRHaWFudDwvc3Bhbj5cXG4gICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0SXNNZW51T3BlbihmYWxzZSl9IGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTUwMCBob3Zlcjp0ZXh0LXdoaXRlIHRyYW5zaXRpb24tYWxsXFxcIj48WCBzaXplPXsyOH0vPjwvYnV0dG9uPlxcbiAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMyBzbTpzcGFjZS15LTggZmxleC0xIG92ZXJmbG93LXktYXV0byBzY3JvbGxiYXItaGlkZVxcXCI+XFxuICAgICAgICAgICAgIHtpc0xvZ2dlZCAmJiB1c2VyPy5pc1N1YnNjcmliZWQgJiYgKFxcbiAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJiZy1yZWQtNjAwLzEwIGJvcmRlciBib3JkZXItcmVkLTYwMC8yMCBwLTQgcm91bmRlZC0yeGwgbWItNCB0ZXh0LWNlbnRlciBzcGFjZS15LTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1bMTBweF0gZm9udC1ibGFjayB0ZXh0LXJlZC01MDAgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVzdFxcXCI+e3QudGltZUxlZnR9PC9wPlxcbiAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC14bCBmb250LWJsYWNrIHRleHQtd2hpdGUgZm9udC1tb25vXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgIHtyZW1haW5pbmdNcyA+IDAgPyBmb3JtYXRUaW1lKHJlbWFpbmluZ01zKSA6IFxcXCLYp9mG2KrZh9mJINin2YTYp9i02KrYsdin2YMgLSDZitix2KzZiSDYp9mE2KrYrNiv2YrYr1xcXCJ9XFxuICAgICAgICAgICAgICAgICAgPC9wPlxcbiAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICApfVxcbiAgICAgICAgICAgICB7aXNMb2dnZWQgJiYgIXVzZXI/LmlzU3Vic2NyaWJlZCAmJiAoXFxuICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzUgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBwLTQgcm91bmRlZC0yeGwgbWItNCB0ZXh0LWNlbnRlclxcXCI+XFxuICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVsxMHB4XSBmb250LWJsYWNrIHRleHQtZ3JheS01MDAgdXBwZXJjYXNlXFxcIj57dC5zdWJzY3JpYmVQcm9tcHR9PC9wPlxcbiAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRWaWV3KCdzdXBlci1naWFudCcpOyBzZXRJc01lbnVPcGVuKGZhbHNlKTsgfX0gY2xhc3NOYW1lPVxcXCJtdC0yIHRleHQtcmVkLTUwMCBmb250LWJsYWNrIHRleHQteHMgdXBwZXJjYXNlIHVuZGVybGluZVxcXCI+e3Quc3Vic2NyaWJlTm93fTwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICApfVxcbiAgICAgICAgICAgICB7W1xcbiAgICAgICAgICAgICAgIHtpZDogJ2hvbWUnLCBpY29uOiBIb21lLCBsYWJlbDogdC5ob21lfSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdwb3N0cy1saXN0JywgaWNvbjogTmV3c3BhcGVyLCBsYWJlbDogdC5wb3N0c1RpdGxlfSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdwcm9maWxlJywgaWNvbjogU2V0dGluZ3MsIGxhYmVsOiB0LnlvdXJBY2NvdW50fSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdzdXBlci1naWFudCcsIGljb246IEZsYW1lLCBsYWJlbDogdC5wcmVtaXVtfSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdub3ZlbHMnLCBpY29uOiBCb29rT3BlbiwgbGFiZWw6IHQubm92ZWxzfSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdmb3J1bScsIGljb246IE1lc3NhZ2VTcXVhcmUsIGxhYmVsOiB0LmZvcnVtfSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdub3RpZmljYXRpb25zJywgaWNvbjogQmVsbCwgbGFiZWw6IHQubm90aWZpY2F0aW9uc30sXFxuICAgICAgICAgICAgICAge2lkOiAnYWJvdXQtdXMnLCBpY29uOiBJbmZvLCBsYWJlbDogdC5hYm91dFVzfSxcXG4gICAgICAgICAgICAgICB7aWQ6ICdjb250YWN0LXVzJywgaWNvbjogUGhvbmVDYWxsLCBsYWJlbDogdC5jb250YWN0VXN9LFxcbiAgICAgICAgICAgICAgIHtpZDogJ3Rlcm1zLWNvbmRpdGlvbnMnLCBpY29uOiBTaGllbGRBbGVydCwgbGFiZWw6IHQudGVybXN9LFxcbiAgICAgICAgICAgICAgIHtpZDogJ3ByaXZhY3ktcG9saWN5JywgaWNvbjogU2hpZWxkQ2hlY2ssIGxhYmVsOiB0LnByaXZhY3lQb2xpY3l9LFxcbiAgICAgICAgICAgICBdLm1hcChtID0+IChcXG4gICAgICAgICAgICAgICA8YnV0dG9uIGtleT17bS5pZH0gb25DbGljaz17KCkgPT4geyBzZXRWaWV3KG0uaWQgYXMgYW55KTsgc2V0SXNNZW51T3BlbihmYWxzZSk7IH19IGNsYXNzTmFtZT1cXFwidy1mdWxsIHB5LTMgc206cHktNSBweC00IHNtOnB4LTggcm91bmRlZC14bCBiZy13aGl0ZS81IGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBncm91cCBob3ZlcjpiZy1yZWQtNjAwLzEwIHRyYW5zaXRpb24tYWxsIGJvcmRlciBib3JkZXItdHJhbnNwYXJlbnQgaG92ZXI6Ym9yZGVyLXJlZC02MDAvMjBcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwiZm9udC1ibGFjayB0ZXh0LXhzIHNtOnRleHQteGwgdGV4dC13aGl0ZSBncm91cC1ob3Zlcjp0ZXh0LXJlZC01MDBcXFwiPnttLmxhYmVsfTwvc3Bhbj5cXG4gICAgICAgICAgICAgICAgICA8bS5pY29uIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTYwMCBncm91cC1ob3Zlcjp0ZXh0LXJlZC01MDBcXFwiIHNpemU9ezE4fSAvPlxcbiAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICApKX1cXG4gICAgICAgICAgICAgeyFpc0xvZ2dlZCAmJiAoXFxuICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB7IHNldFNob3dMb2dpbih0cnVlKTsgc2V0SXNNZW51T3BlbihmYWxzZSk7IH19IGNsYXNzTmFtZT1cXFwidy1mdWxsIHB5LTQgc206cHktNiBweC00IHNtOnB4LTggcm91bmRlZC14bCBiZy1yZWQtNjAwIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBncm91cCBob3ZlcjpzY2FsZS1bMS4wMl0gdHJhbnNpdGlvbi1hbGwgc2hhZG93LXhsXFxcIj5cXG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdGV4dC14cyBzbTp0ZXh0LXhsIHRleHQtd2hpdGUgdXBwZXJjYXNlXFxcIj57dC5qb2luVXN9PC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgIDxVc2VyUGx1cyBjbGFzc05hbWU9XFxcInRleHQtd2hpdGVcXFwiIHNpemU9ezE4fSAvPlxcbiAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICApfVxcbiAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAge2lzTG9nZ2VkICYmIChcXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibXQtYXV0byBwdC02IGJvcmRlci10IGJvcmRlci13aGl0ZS81IHNwYWNlLXktNFxcXCI+XFxuICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggaXRlbXMtY2VudGVyIGdhcC0zIHAtNCBiZy13aGl0ZS81IHJvdW5kZWQtMnhsIGJvcmRlciBib3JkZXItd2hpdGUvMTAgc2hhZG93LWxnXFxcIj5cXG4gICAgICAgICAgICAgICAgICA8aW1nIHNyYz17dXNlcj8ucGhvdG9Vcmx9IGNsYXNzTmFtZT1cXFwidy0xMCBoLTEwIHNtOnctMTQgcm91bmRlZC14bCBib3JkZXItMiBib3JkZXItcmVkLTYwMCBvYmplY3QtY292ZXJcXFwiIC8+XFxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXgtMSBvdmVyZmxvdy1oaWRkZW4gdGV4dC1yaWdodFxcXCI+XFxuICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdGV4dC13aGl0ZSB0ZXh0LVsxMHB4XSBzbTp0ZXh0LWxnIHRydW5jYXRlXFxcIj57dXNlcj8ubmFtZX08L3A+XFxuICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtWzdweF0gc206dGV4dC1bMTBweF0gZm9udC1ibGFjayB0ZXh0LXJlZC02MDAgdXBwZXJjYXNlIG10LTAuNVxcXCI+e2lzQWRtaW4gPyB0LmFkbWluUmFuayA6IHQudXNlclJhbmt9PC9wPlxcbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4geyBzZXRJc0xvZ2dlZChmYWxzZSk7IGxvY2FsU3RvcmFnZS5zZXRJdGVtKCdnaWFudF9sb2dnZWQnLCAnZmFsc2UnKTsgc2V0SXNNZW51T3BlbihmYWxzZSk7IH19IGNsYXNzTmFtZT1cXFwidy1mdWxsIHB5LTMgdGV4dC1yZWQtNTAwIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtWzhweF0gc206dGV4dC1bMTBweF0gZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgZ2FwLTIgaG92ZXI6YmctcmVkLTYwMC8xMCByb3VuZGVkLXhsIHRyYW5zaXRpb24tYWxsXFxcIj5cXG4gICAgICAgICAgICAgICAgICA8TG9nT3V0IHNpemU9ezE2fS8+IHt0LmxvZ291dH1cXG4gICAgICAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgKX1cXG4gICAgICAgPC9kaXY+XFxuICAgIDwvZGl2PlxcbiAgKTtcXG59O1xcblxcbmNvbnN0IEpvaW5Qb3J0YWwgPSAoeyBvbkNsb3NlIH06IHsgb25DbG9zZTogKCkgPT4gdm9pZCB9KSA9PiB7XFxuICBjb25zdCB7IHQsIHVzZXIsIHBsYW5zLCBzZXRJc0xvZ2dlZCwgbG9naW5XaXRoTGlua0tleSB9ID0gdXNlQ29udGV4dChBcHBDb250ZXh0KTtcXG4gIGNvbnN0IFtuYW1lLCBzZXROYW1lXSA9IHVzZVN0YXRlKHVzZXI/Lm5hbWUgfHwgXFxcIlxcXCIpO1xcbiAgY29uc3QgW3Bob3RvLCBzZXRQaG90b10gPSB1c2VTdGF0ZSh1c2VyPy5waG90b1VybCB8fCBMT0dPX1VSTCk7XFxuICBjb25zdCBbcGxhblR5cGUsIHNldFBsYW5UeXBlXSA9IHVzZVN0YXRlKFxcXCJcXFwiKTtcXG4gIGNvbnN0IFtpbnB1dEtleSwgc2V0SW5wdXRLZXldID0gdXNlU3RhdGUoXFxcIlxcXCIpO1xcbiAgY29uc3QgW3Nob3dLZXlMb2dpbiwgc2V0U2hvd0tleUxvZ2luXSA9IHVzZVN0YXRlKGZhbHNlKTtcXG5cXG4gIGNvbnN0IGhhbmRsZUxvZ2luID0gYXN5bmMgKCkgPT4ge1xcbiAgICBpZiAoIW5hbWUudHJpbSgpKSB7XFxuICAgICAgYWxlcnQodC5kaXIgPT09ICdydGwnID8gXFxcItmK2LHYrNmJINil2K/Yrtin2YQg2KfYs9mF2YMg2KPZiNmE2KfZiyFcXFwiIDogXFxcIlBsZWFzZSBlbnRlciB5b3VyIG5hbWUgZmlyc3QhXFxcIik7XFxuICAgICAgcmV0dXJuO1xcbiAgICB9XFxuICAgIGlmICghdXNlcj8uaWQpIHJldHVybjtcXG4gICAgXFxuICAgIHRyeSB7XFxuICAgICAgYXdhaXQgdXBkYXRlRG9jKGRvYyhkYiwgJ3VzZXJzJywgdXNlci5pZCksIHsgbmFtZSwgcGhvdG9Vcmw6IHBob3RvIH0pO1xcbiAgICB9IGNhdGNoIChlKSB7XFxuICAgICAgY29uc29sZS5lcnJvcihcXFwiRXJyb3IgdXBkYXRpbmcgdXNlcjpcXFwiLCBlKTtcXG4gICAgfVxcbiAgICBcXG4gICAgc2V0SXNMb2dnZWQodHJ1ZSk7XFxuICAgIGxvY2FsU3RvcmFnZS5zZXRJdGVtKCdnaWFudF9sb2dnZWQnLCAndHJ1ZScpO1xcbiAgICBvbkNsb3NlKCk7XFxuICB9O1xcblxcbiAgY29uc3QgaGFuZGxlS2V5TG9naW4gPSBhc3luYyAoKSA9PiB7XFxuICAgIGlmICghaW5wdXRLZXkudHJpbSgpKSByZXR1cm47XFxuICAgIGNvbnN0IHN1Y2Nlc3MgPSBhd2FpdCBsb2dpbldpdGhMaW5rS2V5KGlucHV0S2V5LnRyaW0oKSk7XFxuICAgIGlmIChzdWNjZXNzKSB7XFxuICAgICAgb25DbG9zZSgpO1xcbiAgICB9IGVsc2Uge1xcbiAgICAgIGFsZXJ0KHQuZGlyID09PSAncnRsJyA/IFxcXCLZhdmB2KrYp9itINin2YTYsdio2Lcg2LrZitixINi12K3ZititIVxcXCIgOiBcXFwiSW52YWxpZCBMaW5rIEtleSFcXFwiKTtcXG4gICAgfVxcbiAgfTtcXG5cXG4gIGNvbnN0IGhhbmRsZVJlcXVlc3QgPSBhc3luYyAoKSA9PiB7XFxuICAgIGlmICghbmFtZS50cmltKCkpIHtcXG4gICAgICBhbGVydCh0LmRpciA9PT0gJ3J0bCcgPyBcXFwi2YrYsdis2Ykg2KXYr9iu2KfZhCDYp9iz2YXZgyDYo9mI2YTYp9mLIVxcXCIgOiBcXFwiUGxlYXNlIGVudGVyIHlvdXIgbmFtZSBmaXJzdCFcXFwiKTtcXG4gICAgICByZXR1cm47XFxuICAgIH1cXG4gICAgaWYgKCFwbGFuVHlwZSB8fCAhdXNlcj8uaWQpIHJldHVybjtcXG4gICAgXFxuICAgIGNvbnN0IHBsYW4gPSBwbGFucy5maW5kKChwOiBhbnkpID0+IHAubmFtZSA9PT0gcGxhblR5cGUpO1xcbiAgICBpZiAoIXBsYW4pIHJldHVybjtcXG5cXG4gICAgbGV0IGlwID0gXFxcIti62YrYsSDZhdi52LHZiNmBXFxcIjtcXG4gICAgdHJ5IHtcXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaCgnaHR0cHM6Ly9hcGkuaXBpZnkub3JnP2Zvcm1hdD1qc29uJyk7XFxuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IHJlcy5qc29uKCk7XFxuICAgICAgaXAgPSBkYXRhLmlwO1xcbiAgICB9IGNhdGNoIChlKSB7fVxcblxcbiAgICBjb25zdCBtZXNzYWdlID0gYNi32YTYqCDYp9i02KrYsdin2YMg2KzYr9mK2K8g2YHZiiDYudin2YTZhSDYp9mE2LnZhdin2YTZgtipOlxcbtin2LPZhSDYp9mE2LnZhdmE2KfZgjogJHtuYW1lfVxcbklEINin2YTYudmF2YTYp9mCOiAke3VzZXIuaWR9XFxuSVAg2KfZhNis2YfYp9iyOiAke2lwfVxcbtin2YTYqNin2YLYqSDYp9mE2YXYt9mE2YjYqNipOiAke3BsYW4ubmFtZX1cXG7Yp9mE2LPYudixOiAke3BsYW4ucHJpY2V9ICR7dC5sZX1gO1xcblxcbiAgICBjb25zdCB3aGF0c2FwcFVybCA9IGBodHRwczovL3dhLm1lLyR7cGxhbi53aGF0c2FwcC5yZXBsYWNlKCcrJywgJycpfT90ZXh0PSR7ZW5jb2RlVVJJQ29tcG9uZW50KG1lc3NhZ2UpfWA7XFxuXFxuICAgIHRyeSB7XFxuICAgICAgYXdhaXQgdXBkYXRlRG9jKGRvYyhkYiwgJ3VzZXJzJywgdXNlci5pZCksIHsgbmFtZSwgcGhvdG9Vcmw6IHBob3RvIH0pO1xcbiAgICAgIGF3YWl0IGFkZERvYyhjb2xsZWN0aW9uKGRiLCAnc3Vic2NyaXB0aW9uX3JlcXVlc3RzJyksIHtcXG4gICAgICAgIHVzZXJJZDogdXNlci5pZCxcXG4gICAgICAgIHVzZXJOYW1lOiBuYW1lLFxcbiAgICAgICAgcGxhblR5cGU6IHBsYW5UeXBlLFxcbiAgICAgICAgaXA6IGlwLFxcbiAgICAgICAgdGltZXN0YW1wOiBEYXRlLm5vdygpXFxuICAgICAgfSk7XFxuICAgIH0gY2F0Y2ggKGUpIHtcXG4gICAgICBjb25zb2xlLmVycm9yKFxcXCJFcnJvciBpbiBoYW5kbGVSZXF1ZXN0OlxcXCIsIGUpO1xcbiAgICB9XFxuICAgIFxcbiAgICB3aW5kb3cub3Blbih3aGF0c2FwcFVybCwgJ19ibGFuaycpO1xcbiAgICBhbGVydChcXFwi2KrZhSDYqtmI2KzZitmH2YMg2YTZhNmI2KfYqtiz2KfYqCDZhNiq2KPZg9mK2K8g2KfZhNin2LTYqtix2KfZgyDZhdi5INin2YTYpdiv2KfYsdipIVxcXCIpO1xcbiAgICBzZXRJc0xvZ2dlZCh0cnVlKTtcXG4gICAgbG9jYWxTdG9yYWdlLnNldEl0ZW0oJ2dpYW50X2xvZ2dlZCcsICd0cnVlJyk7XFxuICAgIG9uQ2xvc2UoKTtcXG4gIH07XFxuXFxuICByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZml4ZWQgaW5zZXQtMCB6LVsyMDAwXSBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBwLTRcXFwiPlxcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmaXhlZCBpbnNldC0wIGJnLWJsYWNrLzk1IGJhY2tkcm9wLWJsdXIteGxcXFwiIG9uQ2xpY2s9e29uQ2xvc2V9PjwvZGl2PlxcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJyZWxhdGl2ZSB3LWZ1bGwgbWF4LXctbGcgYmctWyMwYTBhMGFdIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC04IHNtOnAtMTIgcm91bmRlZC1bM3JlbV0gc2hhZG93LTJ4bCBzcGFjZS15LTggYW5pbWF0ZS1zY2FsZS1pbiBvdmVyZmxvdy15LWF1dG8gbWF4LWgtWzkwdmhdIHNjcm9sbGJhci1oaWRlXFxcIj5cXG4gICAgICAgIDxidXR0b24gb25DbGljaz17b25DbG9zZX0gY2xhc3NOYW1lPVxcXCJhYnNvbHV0ZSB0b3AtNiBsZWZ0LTYgdGV4dC1ncmF5LTUwMCBob3Zlcjp0ZXh0LXdoaXRlXFxcIj48WCBzaXplPXsyNH0vPjwvYnV0dG9uPlxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInRleHQtY2VudGVyIHNwYWNlLXktNFxcXCI+XFxuICAgICAgICAgICA8aW1nIHNyYz17TE9HT19VUkx9IGNsYXNzTmFtZT1cXFwidy0yMCBoLTIwIG14LWF1dG8gcm91bmRlZC0yeGwgYm9yZGVyLTIgYm9yZGVyLXJlZC02MDAgZmlyZS1nbG93XFxcIiAvPlxcbiAgICAgICAgICAgPGgyIGNsYXNzTmFtZT1cXFwidGV4dC0zeGwgZm9udC1ibGFjayB0ZXh0LXdoaXRlIGxvZ28tdGV4dC1nbG93IHVwcGVyY2FzZVxcXCI+e3QubG9naW5UaXRsZX08L2gyPlxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS02XFxcIj5cXG4gICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGdhcC0yIHAtMSBiZy13aGl0ZS81IHJvdW5kZWQteGxcXFwiPlxcbiAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXRTaG93S2V5TG9naW4oZmFsc2UpfSBjbGFzc05hbWU9e2BmbGV4LTEgcHktMiByb3VuZGVkLWxnIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYW5zaXRpb24tYWxsICR7IXNob3dLZXlMb2dpbiA/ICdiZy1yZWQtNjAwIHRleHQtd2hpdGUnIDogJ3RleHQtZ3JheS01MDAnfWB9Pnt0LmpvaW5Vc308L2J1dHRvbj5cXG4gICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0U2hvd0tleUxvZ2luKHRydWUpfSBjbGFzc05hbWU9e2BmbGV4LTEgcHktMiByb3VuZGVkLWxnIHRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYW5zaXRpb24tYWxsICR7c2hvd0tleUxvZ2luID8gJ2JnLXJlZC02MDAgdGV4dC13aGl0ZScgOiAndGV4dC1ncmF5LTUwMCd9YH0+e3Qua2V5TG9naW59PC9idXR0b24+XFxuICAgICAgICAgICA8L2Rpdj5cXG5cXG4gICAgICAgICAgIHshc2hvd0tleUxvZ2luID8gKFxcbiAgICAgICAgICAgICA8PlxcbiAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxsYWJlbCBjbGFzc05hbWU9XFxcInRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdGV4dC1ncmF5LTUwMCB1cHBlcmNhc2UgcHgtMlxcXCI+e3QueW91ck5hbWV9PC9sYWJlbD5cXG4gICAgICAgICAgICAgICAgICA8aW5wdXQgdmFsdWU9e25hbWV9IG9uQ2hhbmdlPXtlID0+IHNldE5hbWUoZS50YXJnZXQudmFsdWUpfSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy13aGl0ZS81IGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQtMnhsIHRleHQtd2hpdGUgb3V0bGluZS1ub25lIGZvY3VzOmJvcmRlci1yZWQtNjAwIHRyYW5zaXRpb24tYWxsIGZvbnQtYm9sZFxcXCIgLz5cXG4gICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICA8RmlsZUlucHV0IGxhYmVsPXt0LnVwbG9hZEltZ30gdmFsdWU9e3Bob3RvfSBvblZhbHVlQ2hhbmdlPXtzZXRQaG90b30gcGxhY2Vob2xkZXI9XFxcIlVSTFxcXCIgLz5cXG4gICAgICAgICAgICAgICBcXG4gICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS00IHB0LTRcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGl0ZW1zLWNlbnRlciBnYXAtMiB0ZXh0LXJlZC02MDBcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgIDxTaGllbGRBbGVydCBzaXplPXsxNn0vPlxcbiAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1bMTBweF0gZm9udC1ibGFjayB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXN0XFxcIj57dC5zdWJzY3JpYmVOb3d9PC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJncmlkIGdhcC0yXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICB7cGxhbnMubWFwKChwOiBhbnkpID0+IChcXG4gICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGtleT17cC5pZH0gb25DbGljaz17KCkgPT4gc2V0UGxhblR5cGUocC5uYW1lKX0gY2xhc3NOYW1lPXtgcC00IHJvdW5kZWQteGwgYm9yZGVyIGZsZXgganVzdGlmeS1iZXR3ZWVuIGl0ZW1zLWNlbnRlciB0cmFuc2l0aW9uLWFsbCAke3BsYW5UeXBlID09PSBwLm5hbWUgPyAnYmctcmVkLTYwMCBib3JkZXItcmVkLTUwMCB0ZXh0LXdoaXRlJyA6ICdiZy13aGl0ZS81IGJvcmRlci13aGl0ZS8xMCB0ZXh0LWdyYXktNDAwJ31gfT5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdGV4dC14c1xcXCI+e3AubmFtZX08L3NwYW4+XFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVxcXCJ0ZXh0LVsxMHB4XSBmb250LWJvbGQgb3BhY2l0eS02MFxcXCI+e3AucHJpY2V9IHt0LmxlfTwvc3Bhbj5cXG4gICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAgICAgICApKX1cXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICA8L2Rpdj5cXG5cXG4gICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBmbGV4LWNvbCBnYXAtMyBwdC02XFxcIj5cXG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e3BsYW5UeXBlID8gaGFuZGxlUmVxdWVzdCA6IGhhbmRsZUxvZ2lufSBjbGFzc05hbWU9XFxcInctZnVsbCBiZy1yZWQtNjAwIHB5LTUgcm91bmRlZC1bMnJlbV0gZm9udC1ibGFjayB0ZXh0LXdoaXRlIHVwcGVyY2FzZSB0cmFja2luZy13aWRlc3Qgc2hhZG93LTJ4bCBzaGFkb3ctcmVkLTYwMC8yMCBhY3RpdmU6c2NhbGUtOTUgdHJhbnNpdGlvbi1hbGxcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgIHtwbGFuVHlwZSA/IHQuc3Vic2NyaWJlTm93IDogdC5lbnRlcldvcmxkfVxcbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICA8Lz5cXG4gICAgICAgICAgICkgOiAoXFxuICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTYgcHktNFxcXCI+XFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgICA8bGFiZWwgY2xhc3NOYW1lPVxcXCJ0ZXh0LVsxMHB4XSBmb250LWJsYWNrIHRleHQtZ3JheS01MDAgdXBwZXJjYXNlIHB4LTJcXFwiPnt0LmxpbmtLZXl9PC9sYWJlbD5cXG4gICAgICAgICAgICAgICAgICAgPGlucHV0IHZhbHVlPXtpbnB1dEtleX0gb25DaGFuZ2U9e2UgPT4gc2V0SW5wdXRLZXkoZS50YXJnZXQudmFsdWUpfSBwbGFjZWhvbGRlcj17dC5lbnRlcktleX0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgYmctd2hpdGUvNSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHAtNCByb3VuZGVkLTJ4bCB0ZXh0LXdoaXRlIG91dGxpbmUtbm9uZSBmb2N1czpib3JkZXItcmVkLTYwMCB0cmFuc2l0aW9uLWFsbCBmb250LWJvbGQgdGV4dC1jZW50ZXIgdHJhY2tpbmctd2lkZXN0XFxcIiAvPlxcbiAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXtoYW5kbGVLZXlMb2dpbn0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgYmctcmVkLTYwMCBweS01IHJvdW5kZWQtWzJyZW1dIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXN0IHNoYWRvdy0yeGwgc2hhZG93LXJlZC02MDAvMjAgYWN0aXZlOnNjYWxlLTk1IHRyYW5zaXRpb24tYWxsXFxcIj5cXG4gICAgICAgICAgICAgICAgICAge3QubG9naW5XaXRoS2V5fVxcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICApfVxcblxcbiAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggZmxleC1jb2wgZ2FwLTNcXFwiPlxcbiAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiB3aW5kb3cub3BlbignaHR0cHM6Ly93YS5tZS8nLCAnX2JsYW5rJyl9IGNsYXNzTmFtZT1cXFwidy1mdWxsIHB5LTQgdGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHRleHQtWzEwcHhdIHVwcGVyY2FzZSBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciBnYXAtMiBob3Zlcjp0ZXh0LXdoaXRlIHRyYW5zaXRpb24tYWxsXFxcIj5cXG4gICAgICAgICAgICAgICAgIDxQaG9uZUNhbGwgc2l6ZT17MTR9Lz4ge3QuY29udGFjdFVzfVxcbiAgICAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgIDwvZGl2PlxcbiAgICA8L2Rpdj5cXG4gICk7XFxufTtcXG5cXG5jb25zdCBDb21tZW50c1NlY3Rpb24gPSAoeyBtZWRpYUlkLCBtZWRpYVRpdGxlIH06IHsgbWVkaWFJZDogc3RyaW5nLCBtZWRpYVRpdGxlOiBzdHJpbmcgfSkgPT4ge1xcbiAgY29uc3QgeyB0LCB1c2VyLCBpc0FkbWluIH0gPSB1c2VDb250ZXh0KEFwcENvbnRleHQpO1xcbiAgY29uc3QgW2NvbW1lbnRzLCBzZXRDb21tZW50c10gPSB1c2VTdGF0ZTxDb21tZW50W10+KFtdKTtcXG4gIGNvbnN0IFt0ZXh0LCBzZXRUZXh0XSA9IHVzZVN0YXRlKFxcXCJcXFwiKTtcXG4gIGNvbnN0IFtpc1NlbmRpbmcsIHNldElzU2VuZGluZ10gPSB1c2VTdGF0ZShmYWxzZSk7XFxuXFxuICB1c2VFZmZlY3QoKCkgPT4ge1xcbiAgICBjb25zdCBxID0gcXVlcnkoY29sbGVjdGlvbihkYiwgJ2NvbW1lbnRzJyksIHdoZXJlKCdtZWRpYUlkJywgJz09JywgbWVkaWFJZCkpO1xcbiAgICByZXR1cm4gb25TbmFwc2hvdChxLCAocykgPT4ge1xcbiAgICAgIGNvbnN0IGZldGNoZWQgPSBzLmRvY3MubWFwKGQgPT4gKHsgaWQ6IGQuaWQsIC4uLmQuZGF0YSgpIH0gYXMgQ29tbWVudCkpO1xcbiAgICAgIHNldENvbW1lbnRzKGZldGNoZWQuc29ydCgoYSwgYikgPT4gYi50aW1lc3RhbXAgLSBhLnRpbWVzdGFtcCkpO1xcbiAgICB9KTtcXG4gIH0sIFttZWRpYUlkXSk7XFxuXFxuICBjb25zdCBhZGRDb21tZW50ID0gYXN5bmMgKCkgPT4ge1xcbiAgICBpZiAoIXRleHQudHJpbSgpIHx8ICF1c2VyIHx8IGlzU2VuZGluZykgcmV0dXJuO1xcbiAgICBzZXRJc1NlbmRpbmcodHJ1ZSk7XFxuICAgIHRyeSB7XFxuICAgICAgYXdhaXQgYWRkRG9jKGNvbGxlY3Rpb24oZGIsICdjb21tZW50cycpLCB7XFxuICAgICAgICBtZWRpYUlkLCBtZWRpYVRpdGxlLCB1c2VySWQ6IHVzZXIuaWQsIHVzZXJOYW1lOiB1c2VyLm5hbWUsIHVzZXJQaG90bzogdXNlci5waG90b1VybCxcXG4gICAgICAgIHRleHQsIHRpbWVzdGFtcDogRGF0ZS5ub3coKVxcbiAgICAgIH0pO1xcbiAgICAgIHNldFRleHQoXFxcIlxcXCIpO1xcbiAgICB9IGNhdGNoIChlcnJvcikge1xcbiAgICAgIGNvbnNvbGUuZXJyb3IoXFxcIkVycm9yIGFkZGluZyBjb21tZW50OlxcXCIsIGVycm9yKTtcXG4gICAgICBhbGVydChcXFwi2K3Yr9irINiu2LfYoyDYo9ir2YbYp9ihINil2LbYp9mB2Kkg2KfZhNiq2LnZhNmK2YIuXFxcIik7XFxuICAgIH0gZmluYWxseSB7XFxuICAgICAgc2V0SXNTZW5kaW5nKGZhbHNlKTtcXG4gICAgfVxcbiAgfTtcXG5cXG4gIGNvbnN0IGRlbGV0ZUNvbW1lbnQgPSBhc3luYyAoaWQ6IHN0cmluZykgPT4ge1xcbiAgICBpZiAod2luZG93LmNvbmZpcm0oXFxcItit2LDZgSDYp9mE2KrYudmE2YrZgtifXFxcIikpIGF3YWl0IGRlbGV0ZURvYyhkb2MoZGIsICdjb21tZW50cycsIGlkKSk7XFxuICB9O1xcblxcbiAgY29uc3QgcmVwbHlDb21tZW50ID0gYXN5bmMgKGlkOiBzdHJpbmcpID0+IHtcXG4gICAgY29uc3QgciA9IHByb21wdChcXFwi2KfZg9iq2Kgg2KfZhNix2K86XFxcIik7XFxuICAgIGlmIChyKSBhd2FpdCB1cGRhdGVEb2MoZG9jKGRiLCAnY29tbWVudHMnLCBpZCksIHsgcmVwbHlUZXh0OiByIH0pO1xcbiAgfTtcXG5cXG4gIHJldHVybiAoXFxuICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTEwIHNtOnNwYWNlLXktMTYgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXggaXRlbXMtY2VudGVyIGdhcC00XFxcIj5cXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInctMS41IGgtMTAgYmctcmVkLTYwMCByb3VuZGVkLWZ1bGxcXFwiPjwvZGl2PlxcbiAgICAgICAgICA8aDMgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIHNtOnRleHQtNHhsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSB1cHBlcmNhc2VcXFwiPnt0LmNvbW1lbnRzfTwvaDM+XFxuICAgICAgIDwvZGl2PlxcbiAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiYmctd2hpdGUvWzAuMDJdIHAtNCBzbTpwLTEyIHJvdW5kZWQtWzJyZW1dIHNtOnJvdW5kZWQtWzRyZW1dIGJvcmRlciBib3JkZXItd2hpdGUvNSBzcGFjZS15LThcXFwiPlxcbiAgICAgICAgICB7IXVzZXIgPyAoXFxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInAtNCBiZy1yZWQtNjAwLzEwIGJvcmRlciBib3JkZXItcmVkLTYwMC8yMCByb3VuZGVkLTJ4bCB0ZXh0LWNlbnRlclxcXCI+XFxuICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC01MDAgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC1bMTBweF1cXFwiPnt0LmxvZ2luUHJvbXB0fTwvcD5cXG4gICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgKSA6IChcXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtNCBpdGVtcy1jZW50ZXIgYmctYmxhY2svNDAgcC0yIHNtOnAtNCByb3VuZGVkLTJ4bCBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIGZvY3VzLXdpdGhpbjpib3JkZXItcmVkLTYwMCB0cmFuc2l0aW9uLWFsbFxcXCI+XFxuICAgICAgICAgICAgICAgPGlucHV0IHZhbHVlPXt0ZXh0fSBvbkNoYW5nZT17ZSA9PiBzZXRUZXh0KGUudGFyZ2V0LnZhbHVlKX0gZGlzYWJsZWQ9e2lzU2VuZGluZ30gcGxhY2Vob2xkZXI9e3Qud3JpdGVDb21tZW50fSBjbGFzc05hbWU9XFxcImZsZXgtMSBiZy10cmFuc3BhcmVudCBib3JkZXItbm9uZSBvdXRsaW5lLW5vbmUgdGV4dC14cyBzbTp0ZXh0LWxnIHRleHQtd2hpdGUgZGlzYWJsZWQ6b3BhY2l0eS01MFxcXCIgLz5cXG4gICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9e2FkZENvbW1lbnR9IGRpc2FibGVkPXtpc1NlbmRpbmd9IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMCBwLTIgc206cC00IHJvdW5kZWQteGwgc2hhZG93LWxnIGFjdGl2ZTpzY2FsZS05NSB0cmFuc2l0aW9uLWFsbCBkaXNhYmxlZDpvcGFjaXR5LTUwIGRpc2FibGVkOnNjYWxlLTEwMFxcXCI+XFxuICAgICAgICAgICAgICAgICAge2lzU2VuZGluZyA/IDxkaXYgY2xhc3NOYW1lPVxcXCJ3LTUgaC01IGJvcmRlci0yIGJvcmRlci13aGl0ZS8zMCBib3JkZXItdC13aGl0ZSByb3VuZGVkLWZ1bGwgYW5pbWF0ZS1zcGluXFxcIj48L2Rpdj4gOiA8U2VuZCBzaXplPXsxOH0gY2xhc3NOYW1lPVxcXCJ0ZXh0LXdoaXRlXFxcIi8+fVxcbiAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICApfVxcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS02IHNtOnNwYWNlLXktMTBcXFwiPlxcbiAgICAgICAgICAgICB7Y29tbWVudHMubGVuZ3RoID09PSAwID8gKFxcbiAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtY2VudGVyIHRleHQtZ3JheS02MDAgZm9udC1ibGFjayB1cHBlcmNhc2UgdGV4dC1bMTBweF1cXFwiPtmD2YYg2KPZiNmEINmF2YYg2YrYudmE2YIg2YPYudmF2YTYp9mCPC9wPlxcbiAgICAgICAgICAgICApIDogY29tbWVudHMubWFwKGMgPT4gKFxcbiAgICAgICAgICAgICAgICA8ZGl2IGtleT17Yy5pZH0gY2xhc3NOYW1lPVxcXCJzcGFjZS15LTQgZ3JvdXAgYW5pbWF0ZS1mYWRlLWluIGJvcmRlci1yIGJvcmRlci13aGl0ZS81IHByLTRcXFwiPlxcbiAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBqdXN0aWZ5LWJldHdlZW4gaXRlbXMtc3RhcnRcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBnYXAtNCBpdGVtcy1jZW50ZXJcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICA8aW1nIHNyYz17Yy51c2VyUGhvdG99IGNsYXNzTmFtZT1cXFwidy0xMCBoLTEwIHNtOnctMTYgc206aC0xNiByb3VuZGVkLXhsIGJvcmRlciBib3JkZXItd2hpdGUvMTAgb2JqZWN0LWNvdmVyXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICA8ZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVxcXCJmb250LWJsYWNrIHRleHQtd2hpdGUgdGV4dC14cyBzbTp0ZXh0LXhsXFxcIj57Yy51c2VyTmFtZX08L2g0PlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtWzdweF0gc206dGV4dC1bMTBweF0gdGV4dC1ncmF5LTYwMCBmb250LWJsYWNrIHVwcGVyY2FzZVxcXCI+e25ldyBEYXRlKGMudGltZXN0YW1wKS50b0xvY2FsZURhdGVTdHJpbmcoKX08L3A+XFxuICAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgICAgeyhpc0FkbWluIHx8IGMudXNlcklkID09PSB1c2VyPy5pZCkgJiYgKFxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGdhcC0yXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgICB7aXNBZG1pbiAmJiA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHJlcGx5Q29tbWVudChjLmlkKX0gY2xhc3NOYW1lPVxcXCJwLTIgdGV4dC1ibHVlLTUwMCBob3ZlcjpiZy1ibHVlLTUwMC8xMCByb3VuZGVkLWxnXFxcIj48UmVwbHkgc2l6ZT17MTZ9Lz48L2J1dHRvbj59XFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBkZWxldGVDb21tZW50KGMuaWQpfSBjbGFzc05hbWU9XFxcInAtMiB0ZXh0LXJlZC01MDAgaG92ZXI6YmctcmVkLTUwMC8xMCByb3VuZGVkLWxnXFxcIj48VHJhc2gyIHNpemU9ezE2fS8+PC9idXR0b24+XFxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICA8cCBjbGFzc05hbWU9XFxcInRleHQtZ3JheS0zMDAgdGV4dC14cyBzbTp0ZXh0LWxnIGxlYWRpbmctcmVsYXhlZFxcXCI+e2MudGV4dH08L3A+XFxuICAgICAgICAgICAgICAgICAgIHtjLnJlcGx5VGV4dCAmJiAoXFxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJiZy1yZWQtNjAwLzUgYm9yZGVyLXItNCBib3JkZXItcmVkLTYwMCBwLTQgc206cC04IHJvdW5kZWQtMnhsIG1yLTQgc206bXItMTIgc3BhY2UteS0yXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVs4cHhdIHNtOnRleHQteHMgZm9udC1ibGFjayB0ZXh0LXJlZC02MDAgdXBwZXJjYXNlIGZsZXggaXRlbXMtY2VudGVyIGdhcC0yXFxcIj48U2hpZWxkQ2hlY2sgc2l6ZT17MTJ9Lz4ge3QuYWRtaW5SYW5rfTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LXdoaXRlIHRleHQteHMgc206dGV4dC1sZyBpdGFsaWNcXFwiPlxcXCJ7Yy5yZXBseVRleHR9XFxcIjwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICApKX1cXG4gICAgICAgICAgPC9kaXY+XFxuICAgICAgIDwvZGl2PlxcbiAgICA8L2Rpdj5cXG4gICk7XFxufTtcXG5cXG5jb25zdCBTZWxlY3RlZE1lZGlhID0gKCkgPT4ge1xcbiAgY29uc3QgeyB0LCBzZWxlY3RlZE1lZGlhLCBzZXRTZWxlY3RlZE1lZGlhLCB1c2VyLCBpc0FkbWluLCBzZXRWaWV3IH0gPSB1c2VDb250ZXh0KEFwcENvbnRleHQpO1xcbiAgaWYgKCFzZWxlY3RlZE1lZGlhKSByZXR1cm4gbnVsbDtcXG5cXG4gIHJldHVybiAoXFxuICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmaXhlZCBpbnNldC0wIHotWzEwMDBdIGJnLWJsYWNrLzk1IGJhY2tkcm9wLWJsdXItM3hsIG92ZXJmbG93LXktYXV0byBhbmltYXRlLWZhZGUtaW4gc2Nyb2xsYmFyLWhpZGVcXFwiPlxcbiAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJtYXgtdy03eGwgbXgtYXV0byBtaW4taC1zY3JlZW4gcC0zIHNtOnAtMjAgcmVsYXRpdmVcXFwiPlxcbiAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXRTZWxlY3RlZE1lZGlhKG51bGwpfSBjbGFzc05hbWU9XFxcImZpeGVkIHRvcC00IGxlZnQtNCBzbTp0b3AtMTYgc206bGVmdC0xNiBiZy1ibGFjay82MCBwLTIuNSBzbTpwLTYgcm91bmRlZC1mdWxsIGJvcmRlciBib3JkZXItd2hpdGUvMTAgdGV4dC13aGl0ZSB6LVsxMDEwXSBob3ZlcjpiZy1yZWQtNjAwIHRyYW5zaXRpb24tYWxsIHNoYWRvdy0yeGwgYWN0aXZlOnNjYWxlLTkwXFxcIj48WCBzaXplPXsyMH0vPjwvYnV0dG9uPlxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktOCBzbTpzcGFjZS15LTE2XFxcIj5cXG4gICAgICAgICAgIHtzZWxlY3RlZE1lZGlhLmNhdGVnb3J5ID09PSAnc3VwZXInICYmICF1c2VyPy5pc1N1YnNjcmliZWQgJiYgIWlzQWRtaW4gPyAoXFxuICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgaC1bNjB2aF0gZmxleCBmbGV4LWNvbCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgYmctYmxhY2svNjAgYmFja2Ryb3AtYmx1ci0zeGwgcm91bmRlZC1bNHJlbV0gYm9yZGVyLTIgYm9yZGVyLWRhc2hlZCBib3JkZXItcmVkLTYwMC8zMCBzcGFjZS15LTYgcC0xMCB0ZXh0LWNlbnRlclxcXCI+XFxuICAgICAgICAgICAgICAgIDxMb2NrIHNpemU9ezgwfSBjbGFzc05hbWU9XFxcInRleHQtcmVkLTYwMCBhbmltYXRlLWJvdW5jZVxcXCIgLz5cXG4gICAgICAgICAgICAgICAgPGgyIGNsYXNzTmFtZT1cXFwidGV4dC0zeGwgc206dGV4dC01eGwgZm9udC1ibGFjayB0ZXh0LXdoaXRlIHVwcGVyY2FzZVxcXCI+e3QubG9naW5Qcm9tcHR9PC9oMj5cXG4gICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LWdyYXktNDAwIG1heC13LW1kXFxcIj57dC5zdWJzY3JpYmVQcm9tcHR9PC9wPlxcbiAgICAgICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHsgc2V0U2VsZWN0ZWRNZWRpYShudWxsKTsgc2V0Vmlldygnc3VwZXItZ2lhbnQnKTsgfX0gY2xhc3NOYW1lPVxcXCJiZy1yZWQtNjAwIHB4LTEwIHB5LTQgcm91bmRlZC0yeGwgZm9udC1ibGFjayB0ZXh0LXdoaXRlIHVwcGVyY2FzZSBzaGFkb3ctMnhsIHNoYWRvdy1yZWQtNjAwLzQwIGhvdmVyOnNjYWxlLTEwNSB0cmFuc2l0aW9uLWFsbFxcXCI+XFxuICAgICAgICAgICAgICAgICAgIHt0LnN1YnNjcmliZU5vd31cXG4gICAgICAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgKSA6IChcXG4gICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInctZnVsbCBoLVs0NXZoXSBzbTpoLVs4MHZoXSByb3VuZGVkLTJ4bCBzbTpyb3VuZGVkLVs0cmVtXSBvdmVyZmxvdy1oaWRkZW4gYm9yZGVyLTIgYm9yZGVyLXJlZC02MDAvMzAgc2hhZG93LVswXzBfNTBweF9yZ2JhKDIzOSw2OCw2OCwwLjIpXSBiZy1ibGFjayByZWxhdGl2ZSBncm91cCBtdC0xMCBzbTptdC0wXFxcIj5cXG4gICAgICAgICAgICAgICAgeyAoc2VsZWN0ZWRNZWRpYS52aWRlb1VybCB8fCBzZWxlY3RlZE1lZGlhLmJvb2tVcmwpPy5zdGFydHNXaXRoKCdkYXRhOnZpZGVvJykgfHwgKHNlbGVjdGVkTWVkaWEudmlkZW9VcmwgfHwgc2VsZWN0ZWRNZWRpYS5ib29rVXJsKT8ubWF0Y2goL1xcXFwuKG1wNHx3ZWJtfG9nZykkL2kpID8gKFxcbiAgICAgICAgICAgICAgICAgICAgPHZpZGVvIHNyYz17c2VsZWN0ZWRNZWRpYS52aWRlb1VybCB8fCBzZWxlY3RlZE1lZGlhLmJvb2tVcmx9IGNvbnRyb2xzIGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBvYmplY3QtY29udGFpblxcXCIgLz5cXG4gICAgICAgICAgICAgICAgKSA6IChcXG4gICAgICAgICAgICAgICAgICAgIDxpZnJhbWUgc3JjPXtmb3JtYXRFbWJlZFVybChzZWxlY3RlZE1lZGlhLnZpZGVvVXJsIHx8IHNlbGVjdGVkTWVkaWEuYm9va1VybCl9IGNsYXNzTmFtZT1cXFwidy1mdWxsIGgtZnVsbCBib3JkZXItbm9uZVxcXCIgYWxsb3dGdWxsU2NyZWVuIGxvYWRpbmc9XFxcImxhenlcXFwiIHRpdGxlPXtzZWxlY3RlZE1lZGlhLnRpdGxlfSBhbGxvdz1cXFwiYWNjZWxlcm9tZXRlcjsgYXV0b3BsYXk7IGNsaXBib2FyZC13cml0ZTsgZW5jcnlwdGVkLW1lZGlhOyBneXJvc2NvcGU7IHBpY3R1cmUtaW4tcGljdHVyZTsgd2ViLXNoYXJlOyBmdWxsc2NyZWVuXFxcIj48L2lmcmFtZT5cXG4gICAgICAgICAgICAgICAgKX1cXG4gICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICApfVxcbiAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImJnLXdoaXRlL1swLjAyXSBiYWNrZHJvcC1ibHVyLTN4bCBwLTUgc206cC0xNiByb3VuZGVkLVsxLjVyZW1dIHNtOnJvdW5kZWQtWzVyZW1dIGJvcmRlciBib3JkZXItd2hpdGUvNSBzcGFjZS15LTYgc206c3BhY2UteS0xMCBzaGFkb3ctMnhsXFxcIj5cXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4IGZsZXgtY29sIGxnOmZsZXgtcm93IGp1c3RpZnktYmV0d2VlbiBpdGVtcy1zdGFydCBnYXAtNCBzbTpnYXAtOFxcXCI+XFxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS0yIHNtOnNwYWNlLXktMyBmbGV4LTEgdGV4dC1yaWdodFxcXCI+XFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBmbGV4LXdyYXAgaXRlbXMtY2VudGVyIGdhcC0yIHNtOmdhcC0zXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgIDxoMiBjbGFzc05hbWU9XFxcInRleHQteGwgc206dGV4dC03eGwgZm9udC1ibGFjayB0ZXh0LXdoaXRlIGxvZ28tdGV4dC1nbG93IGxlYWRpbmctdGlnaHQgYnJlYWstd29yZHNcXFwiPntzZWxlY3RlZE1lZGlhLnRpdGxlfTwvaDI+XFxuICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XFxcImJnLXJlZC02MDAvMTAgYm9yZGVyIGJvcmRlci1yZWQtNjAwIHRleHQtcmVkLTYwMCBweC0yIHB5LTAuNSByb3VuZGVkLWZ1bGwgdGV4dC1bN3B4XSBzbTp0ZXh0LXhzIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYWNraW5nLVswLjFlbV0gc2hhZG93LWxnIHNocmluay0wXFxcIj57c2VsZWN0ZWRNZWRpYS5jYXRlZ29yeSA9PT0gJ3N1cGVyJyA/IHQuZWxpdGUgOiB0LmZyZWV9PC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBmbGV4LXdyYXAgaXRlbXMtY2VudGVyIGdhcC0zIG10LTRcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAge3NlbGVjdGVkTWVkaWEuYWxsb3dEb3dubG9hZCAmJiAoXFxuICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gd2luZG93Lm9wZW4oc2VsZWN0ZWRNZWRpYS52aWRlb1VybCB8fCBzZWxlY3RlZE1lZGlhLmJvb2tVcmwsICdfYmxhbmsnKX0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IGhvdmVyOmJnLXdoaXRlLzEwIHRleHQtd2hpdGUgcHgtNiBweS0zIHJvdW5kZWQtMnhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtWzEwcHhdIGJvcmRlciBib3JkZXItd2hpdGUvMTAgdHJhbnNpdGlvbi1hbGwgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgZ2FwLTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgIDxEb3dubG9hZCBzaXplPXsxNn0gLz4ge3QuZG93bmxvYWR9XFxuICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICAgICAgICAgKX1cXG4gICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4ge1xcbiAgICAgICAgICAgICAgICAgICAgICAgICBuYXZpZ2F0b3IuY2xpcGJvYXJkLndyaXRlVGV4dCh3aW5kb3cubG9jYXRpb24uaHJlZik7XFxuICAgICAgICAgICAgICAgICAgICAgICAgIGFsZXJ0KHQua2V5Q29waWVkKTtcXG4gICAgICAgICAgICAgICAgICAgICAgIH19IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMCB0ZXh0LXdoaXRlIHB4LTYgcHktMyByb3VuZGVkLTJ4bCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LVsxMHB4XSBzaGFkb3ctbGcgc2hhZG93LXJlZC02MDAvMjAgaG92ZXI6c2NhbGUtMTA1IHRyYW5zaXRpb24tYWxsIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyIGdhcC0yXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPFNoYXJlMiBzaXplPXsxNn0gLz4ge3Quc2hhcmV9XFxuICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAgICAgICAgIHtzZWxlY3RlZE1lZGlhLnNvdXJjZVVybCAmJiAoXFxuICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gd2luZG93Lm9wZW4oc2VsZWN0ZWRNZWRpYS5zb3VyY2VVcmwsICdfYmxhbmsnKX0gY2xhc3NOYW1lPVxcXCJiZy13aGl0ZS81IHRleHQtd2hpdGUgcHgtNiBweS0zIHJvdW5kZWQtMnhsIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRleHQtWzEwcHhdIGJvcmRlciBib3JkZXItd2hpdGUvMTAgdHJhbnNpdGlvbi1hbGwgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgZ2FwLTJcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8RXh0ZXJuYWxMaW5rIHNpemU9ezE2fS8+IHt0LnZpZXdGcm9tU291cmNlfVxcbiAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgICAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwic3BhY2UteS00IHNtOnNwYWNlLXktNiB0ZXh0LXJpZ2h0XFxcIj5cXG4gICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTMwMCBsZWFkaW5nLXJlbGF4ZWQgdGV4dC1bMTFweF0gc206dGV4dC0yeGwgZm9udC1tZWRpdW0gbWF4LXctNnhsIGJyZWFrLXdvcmRzIHRleHQtanVzdGlmeVxcXCI+e3NlbGVjdGVkTWVkaWEuZGVzY3JpcHRpb259PC9wPlxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgIDxDb21tZW50c1NlY3Rpb24gbWVkaWFJZD17c2VsZWN0ZWRNZWRpYS5pZH0gbWVkaWFUaXRsZT17c2VsZWN0ZWRNZWRpYS50aXRsZX0gLz5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgIDwvZGl2PlxcbiAgICA8L2Rpdj5cXG4gICk7XFxufTtcXG5cXG5jb25zdCBBcHBDb250ZW50ID0gKCkgPT4ge1xcbiAgY29uc3QgY29udGV4dCA9IHVzZUNvbnRleHQoQXBwQ29udGV4dCk7XFxuICBjb25zdCB7IHQsIGN1cnJlbnRWaWV3LCBsb2FkaW5nLCBzZWxlY3RlZE1lZGlhLCBzZXRTZWxlY3RlZE1lZGlhLCB1c2VyLCBpc0FkbWluLCBzZXRWaWV3LCB2aWRlb3MsIGJvb2tzLCBwbGFucywgbm90aWZpY2F0aW9ucywgaXNMb2dnZWQsIHNldFNob3dMb2dpbiwgc2hvd0xvZ2luLCBsYW5ndWFnZSwgc2V0TGFuZ3VhZ2UsIHBvc3RzLCBpc01lbnVPcGVuLCBzZXRJc01lbnVPcGVuLCByZW1haW5pbmdNcywgY29va2llQWNjZXB0ZWQsIHNldENvb2tpZUFjY2VwdGVkLCBzZWFzb25zIH0gPSBjb250ZXh0O1xcbiAgY29uc3QgW3NlbGVjdGVkUG9zdCwgc2V0U2VsZWN0ZWRQb3N0XSA9IHVzZVN0YXRlPFBvc3QgfCBudWxsPihudWxsKTtcXG5cXG4gIGlmIChsb2FkaW5nKSByZXR1cm4gKFxcbiAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiaC1zY3JlZW4gZmxleCBmbGV4LWNvbCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgYmctYmxhY2tcXFwiPlxcbiAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicmVsYXRpdmVcXFwiPlxcbiAgICAgICAgICA8aW1nIHNyYz17TE9HT19VUkx9IGNsYXNzTmFtZT1cXFwidy0yNCBoLTI0IHNtOnctMzIgc206aC0zMiByb3VuZGVkLWZ1bGwgYm9yZGVyLTQgYm9yZGVyLXJlZC02MDAgYW5pbWF0ZS1wdWxzZSBmaXJlLWdsb3dcXFwiIC8+XFxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJhYnNvbHV0ZSBpbnNldC0wIGJvcmRlci04IGJvcmRlci10cmFuc3BhcmVudCBib3JkZXItdC1yZWQtNjAwIHJvdW5kZWQtZnVsbCBhbmltYXRlLXNwaW5cXFwiPjwvZGl2PlxcbiAgICAgICA8L2Rpdj5cXG4gICAgICAgPGgxIGNsYXNzTmFtZT1cXFwibXQtOCB0ZXh0LTJ4bCBzbTp0ZXh0LTR4bCBmb250LWJsYWNrIHRleHQtcmVkLTYwMCB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXN0IGxvZ28tdGV4dC1nbG93IGFuaW1hdGUtYm91bmNlXFxcIj5BbmltZTRHaWFudDwvaDE+XFxuICAgIDwvZGl2PlxcbiAgKTtcXG5cXG4gIHJldHVybiAoXFxuICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJtaW4taC1zY3JlZW4gc2VsZWN0aW9uOmJnLXJlZC02MDAgbm8tc2VsZWN0IHBiLTMyIG92ZXJmbG93LXgtaGlkZGVuIGJnLVsjMDUwNTA1XVxcXCIgZGlyPXt0LmRpcn0+XFxuICAgICAgPGhlYWRlciBjbGFzc05hbWU9XFxcImZpeGVkIHRvcC0wIGxlZnQtMCByaWdodC0wIHotWzQwMF0gcHgtMyBzbTpweC0xMiBweS0zIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBiZy1ibGFjay83MCBiYWNrZHJvcC1ibHVyLTN4bCBib3JkZXItYiBib3JkZXItd2hpdGUvNVxcXCI+XFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTIgc206Z2FwLTNcXFwiPlxcbiAgICAgICAgICAgPGltZyBzcmM9e3VzZXI/LnBob3RvVXJsIHx8IExPR09fVVJMfSBjbGFzc05hbWU9XFxcInctOCBoLTggc206dy0xMCBzbTpoLTEwIHJvdW5kZWQtbGcgYm9yZGVyIGJvcmRlci13aGl0ZS8xMCBjdXJzb3ItcG9pbnRlclxcXCIgb25DbGljaz17KCkgPT4gc2V0SXNNZW51T3Blbih0cnVlKX0gLz5cXG4gICAgICAgICAgIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0VmlldygncHJvZmlsZScpfSBjbGFzc05hbWU9e2B3LTggaC04IHNtOnctMTAgc206aC0xMCByb3VuZGVkLWxnIGZsZXggaXRlbXMtY2VudGVyIGp1c3RpZnktY2VudGVyICR7Y3VycmVudFZpZXcgPT09ICdwcm9maWxlJyA/ICd0ZXh0LXJlZC02MDAgYmctcmVkLTYwMC8xMCcgOiAnYmctd2hpdGUvNSB0ZXh0LWdyYXktNDAwJ31gfT5cXG4gICAgICAgICAgICAgIDxVc2VyQ2lyY2xlIHNpemU9ezIwfSAvPlxcbiAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHNldExhbmd1YWdlKGxhbmd1YWdlID09PSAnYXInID8gJ2VuJyA6ICdhcicpfSBjbGFzc05hbWU9XFxcImJnLXdoaXRlLzUgdy04IGgtOCBzbTp3LTEwIHNtOmgtMTAgcm91bmRlZC1sZyBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciB0ZXh0LVs4cHhdIGZvbnQtYmxhY2sgdGV4dC1ncmF5LTQwMFxcXCI+QVIvRU48L2J1dHRvbj5cXG4gICAgICAgICAgIHtpc0FkbWluICYmIDxidXR0b24gb25DbGljaz17KCkgPT4gc2V0VmlldygnYWRtaW4nKX0gY2xhc3NOYW1lPXtgdy04IGgtOCBzbTp3LTEwIHNtOmgtMTAgcm91bmRlZC1sZyBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciAke2N1cnJlbnRWaWV3ID09PSAnYWRtaW4nID8gJ2JnLXJlZC02MDAgdGV4dC13aGl0ZScgOiAnYmctd2hpdGUvNSB0ZXh0LWdyYXktNDAwJ31gfT48U2V0dGluZ3Mgc2l6ZT17MTZ9Lz48L2J1dHRvbj59XFxuICAgICAgICAgICB7IWlzTG9nZ2VkICYmIChcXG4gICAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXRTaG93TG9naW4odHJ1ZSl9IGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMCBweC0zIHB5LTEuNSByb3VuZGVkLWxnIGZsZXggaXRlbXMtY2VudGVyIGdhcC0xIGZvbnQtYmxhY2sgdGV4dC1bOHB4XSBzbTp0ZXh0LXhzIHVwcGVyY2FzZSBob3ZlcjpzY2FsZS0xMDUgYWN0aXZlOnNjYWxlLTk1IHRyYW5zaXRpb24tYWxsIHNoYWRvdy14bCBzaGFkb3ctcmVkLTYwMC8zMCB0ZXh0LXdoaXRlXFxcIj5cXG4gICAgICAgICAgICAgICAgPFVzZXJQbHVzIHNpemU9ezEyfS8+IDxzcGFuIGNsYXNzTmFtZT1cXFwiaGlkZGVuIHhzOmlubGluZVxcXCI+e3Quam9pblVzfTwvc3Bhbj5cXG4gICAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgICApfVxcbiAgICAgICAgICAgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBzZXRWaWV3KCdub3RpZmljYXRpb25zJyl9IGNsYXNzTmFtZT17YGJnLXdoaXRlLzUgdy04IGgtOCBzbTp3LTEwIHNtOmgtMTAgcm91bmRlZC1sZyBmbGV4IGl0ZW1zLWNlbnRlciBqdXN0aWZ5LWNlbnRlciAke2N1cnJlbnRWaWV3ID09PSAnbm90aWZpY2F0aW9ucycgPyAndGV4dC1yZWQtNjAwJyA6ICd0ZXh0LWdyYXktNDAwJ31gfT5cXG4gICAgICAgICAgICAgIDxCZWxsIHNpemU9ezE2fSAvPlxcbiAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHNldFZpZXcoJ3NlYXJjaCcpfSBjbGFzc05hbWU9e2BiZy13aGl0ZS81IHctOCBoLTggc206dy0xMCBzbTpoLTEwIHJvdW5kZWQtbGcgZmxleCBpdGVtcy1jZW50ZXIganVzdGlmeS1jZW50ZXIgJHtjdXJyZW50VmlldyA9PT0gJ3NlYXJjaCcgPyAndGV4dC1yZWQtNjAwJyA6ICd0ZXh0LWdyYXktNDAwJ31gfT5cXG4gICAgICAgICAgICAgIDxTZWFyY2ggc2l6ZT17MTZ9IC8+XFxuICAgICAgICAgICA8L2J1dHRvbj5cXG4gICAgICAgIDwvZGl2PlxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXgtMSBmbGV4IGp1c3RpZnktY2VudGVyIHB4LTFcXFwiPlxcbiAgICAgICAgICAgPGgxIGNsYXNzTmFtZT1cXFwidGV4dC1zbSBzbTp0ZXh0LTR4bCBmb250LWJsYWNrIGxvZ28tdGV4dC1nbG93IHVwcGVyY2FzZSB0cmFja2luZy10aWdodGVyIHRleHQtd2hpdGUgdHJ1bmNhdGUgbWF4LXctWzEwMHB4XSBzbTptYXgtdy1ub25lXFxcIj57dC5zaXRlTmFtZX08L2gxPlxcbiAgICAgICAgPC9kaXY+XFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXJcXFwiPlxcbiAgICAgICAgICAgPGltZyBzcmM9e0xPR09fVVJMfSBjbGFzc05hbWU9XFxcInctOCBoLTggc206dy0xMiBzbTpoLTEyIHJvdW5kZWQtbGcgYm9yZGVyLTIgYm9yZGVyLXJlZC02MDAgc2hhZG93LTJ4bCBmaXJlLWdsb3dcXFwiIC8+XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICA8L2hlYWRlcj5cXG5cXG4gICAgICA8U2lkZU1lbnUgLz5cXG5cXG4gICAgICA8bWFpbiBjbGFzc05hbWU9XFxcInB0LTIwIHNtOnB0LTI0IHB4LTMgc206cHgtOCBtYXgtdy1zY3JlZW4tMnhsIG14LWF1dG8gc3BhY2UteS0xMCBzbTpzcGFjZS15LTE2XFxcIj5cXG4gICAgICAgIHtjdXJyZW50VmlldyA9PT0gJ2hvbWUnICYmIChcXG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcInNwYWNlLXktMTAgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICAgICAgICB7c2VsZWN0ZWRNZWRpYSA/IChcXG4gICAgICAgICAgICAgIDxTZWxlY3RlZE1lZGlhIC8+XFxuICAgICAgICAgICAgKSA6IChcXG4gICAgICAgICAgICAgIDw+XFxuICAgICAgICAgICAgICAgIHtwb3N0cy5sZW5ndGggPiAwICYmIChcXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicmVsYXRpdmUgaC01NiBzbTpoLVszMnJlbV0gcm91bmRlZC0yeGwgc206cm91bmRlZC1bNHJlbV0gb3ZlcmZsb3ctaGlkZGVuIHNoYWRvdy0yeGwgYm9yZGVyIGJvcmRlci13aGl0ZS81IGN1cnNvci1wb2ludGVyIGFjdGl2ZTpzY2FsZS1bMC45OF0gdHJhbnNpdGlvbi1hbGxcXFwiIG9uQ2xpY2s9eygpID0+IHsgc2V0U2VsZWN0ZWRQb3N0KHBvc3RzWzBdKTsgc2V0VmlldygncG9zdC12aWV3Jyk7IH19PlxcbiAgICAgICAgICAgICAgICAgICAgPGltZyBzcmM9e3Bvc3RzWzBdLmltYWdlc1swXSB8fCBMT0dPX1VSTH0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgaC1mdWxsIG9iamVjdC1jb3ZlclxcXCIgLz5cXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJhYnNvbHV0ZSBpbnNldC0wIGJnLWdyYWRpZW50LXRvLXQgZnJvbS1ibGFjayB2aWEtYmxhY2svMjAgdG8tdHJhbnNwYXJlbnQgZmxleCBmbGV4LWNvbCBqdXN0aWZ5LWVuZCBwLTQgc206cC0xMlxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVxcXCJiZy1yZWQtNjAwIHctZml0IHB4LTIgcHktMC41IHJvdW5kZWQtZnVsbCB0ZXh0LVs3cHhdIHNtOnRleHQtWzEwcHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIG1iLTEgc206bWItNCB0cmFja2luZy13aWRlc3QgdGV4dC13aGl0ZSBzaGFkb3ctbGdcXFwiPtij2K3Yr9irINit2LXYsdmK2KfYqiDYp9mE2LnZhdin2YTZgtipPC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxoMiBjbGFzc05hbWU9XFxcInRleHQtYmFzZSBzbTp0ZXh0LTZ4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgbG9nby10ZXh0LWdsb3cgbGVhZGluZy10aWdodCBsaW5lLWNsYW1wLTJcXFwiPntwb3N0c1swXS50aXRsZX08L2gyPlxcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICAgICl9XFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTEyIHNtOnNwYWNlLXktMjRcXFwiPlxcbiAgICAgICAgICAgICAgICAgIDxNZWRpYVJvdyBsaXN0PXtzZWFzb25zfSB0aXRsZT17dC5zZWFzb25zfSBzZXRTZWxlY3RlZE1lZGlhPXtzZXRTZWxlY3RlZE1lZGlhfSB0PXt0fSB0eXBlPVxcXCJzZWFzb25cXFwiIC8+XFxuICAgICAgICAgICAgICAgICAgPE1lZGlhUm93IGxpc3Q9e3ZpZGVvcy5maWx0ZXIodiA9PiB2LmNhdGVnb3J5ID09PSAnc3VwZXInICYmICFzZWFzb25zLnNvbWUocyA9PiBzLnZpZGVvSWRzLmluY2x1ZGVzKHYuaWQpKSl9IHRpdGxlPXt0LnN1cGVyR2lhbnR9IHNldFNlbGVjdGVkTWVkaWE9e3NldFNlbGVjdGVkTWVkaWF9IHQ9e3R9IC8+XFxuICAgICAgICAgICAgICAgICAgPE1lZGlhUm93IGxpc3Q9e3ZpZGVvcy5maWx0ZXIodiA9PiB2LmNhdGVnb3J5ID09PSAnb3BlbicgJiYgIXNlYXNvbnMuc29tZShzID0+IHMudmlkZW9JZHMuaW5jbHVkZXModi5pZCkpKX0gdGl0bGU9e3QuZnJlZVZpZGVvc30gc2V0U2VsZWN0ZWRNZWRpYT17c2V0U2VsZWN0ZWRNZWRpYX0gdD17dH0gLz5cXG4gICAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICAgICA8Lz5cXG4gICAgICAgICAgICApfVxcbiAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICl9XFxuXFxuICAgICAgICB7Y3VycmVudFZpZXcgPT09ICdwb3N0LXZpZXcnICYmIHNlbGVjdGVkUG9zdCAmJiAoXFxuICAgICAgICAgICA8UG9zdFZpZXcgcG9zdD17c2VsZWN0ZWRQb3N0fSBvbkJhY2s9eygpID0+IHNldFZpZXcoJ2hvbWUnKX0gdD17dH0gLz5cXG4gICAgICAgICl9XFxuXFxuICAgICAgICB7Y3VycmVudFZpZXcgPT09ICdwb3N0cy1saXN0JyAmJiAoXFxuICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctNXhsIG14LWF1dG8gc3BhY2UteS0xMCBzbTpzcGFjZS15LTE2IGFuaW1hdGUtZmFkZS1pbiBwYi0yMFxcXCI+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZmxleCBpdGVtcy1jZW50ZXIgZ2FwLTMgc206Z2FwLTYgcHgtMVxcXCI+XFxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwidy0xLjUgc206dy00IGgtMTAgc206aC0yMCBiZy1yZWQtNjAwIHJvdW5kZWQtZnVsbFxcXCI+PC9kaXY+XFxuICAgICAgICAgICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIHNtOnRleHQtN3hsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSB1cHBlcmNhc2UgdHJhY2tpbmctdGlnaHRlciBsb2dvLXRleHQtZ2xvdyBsZWFkaW5nLW5vbmVcXFwiPnt0LnBvc3RzVGl0bGV9PC9oMj5cXG4gICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ2FwLTYgc206Z2FwLTE2XFxcIj5cXG4gICAgICAgICAgICAgICAgIHtwb3N0cy5sZW5ndGggPT09IDAgPyAoXFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwicHktMjAgdGV4dC1jZW50ZXIgdGV4dC1ncmF5LTYwMCBmb250LWJsYWNrIHVwcGVyY2FzZSB0ZXh0LXhzXFxcIj7ZhNinINiq2YjYrNivINmF2YbYtNmI2LHYp9iqINmE2YTYudmF2KfZhNmC2Kkg2KjYudivPC9kaXY+XFxuICAgICAgICAgICAgICAgICApIDogcG9zdHMubWFwKHAgPT4gKFxcbiAgICAgICAgICAgICAgICAgICA8ZGl2IGtleT17cC5pZH0gb25DbGljaz17KCkgPT4geyBzZXRTZWxlY3RlZFBvc3QocCk7IHNldFZpZXcoJ3Bvc3QtdmlldycpOyB9fSBjbGFzc05hbWU9XFxcImJnLWJsYWNrLzQwIGJvcmRlciBib3JkZXItd2hpdGUvNSByb3VuZGVkLTJ4bCBzbTpyb3VuZGVkLVs0cmVtXSBvdmVyZmxvdy1oaWRkZW4gc2hhZG93LTJ4bCBhY3RpdmU6c2NhbGUtWzAuOThdIHRyYW5zaXRpb24tYWxsXFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAge3AuaW1hZ2VzICYmIHAuaW1hZ2VzWzBdICYmIDxpbWcgc3JjPXtwLmltYWdlc1swXX0gY2xhc3NOYW1lPVxcXCJ3LWZ1bGwgaC00MCBzbTpoLTk2IG9iamVjdC1jb3ZlclxcXCIgLz59XFxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJwLTQgc206cC0xMiBzcGFjZS15LTIgc206c3BhY2UteS02XFxcIj5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZsZXgganVzdGlmeS1iZXR3ZWVuIGl0ZW1zLWNlbnRlciB0ZXh0LVs3cHhdIHNtOnRleHQteHMgdGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHVwcGVyY2FzZVxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPjxDYWxlbmRhciBzaXplPXsxMH0gY2xhc3NOYW1lPVxcXCJpbmxpbmUgbXItMSB0ZXh0LXJlZC02MDBcXFwiLz4ge25ldyBEYXRlKHAudGltZXN0YW1wKS50b0xvY2FsZURhdGVTdHJpbmcoKX08L3NwYW4+XFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cXFwiYmctcmVkLTYwMC8xMCB0ZXh0LXJlZC02MDAgcHgtMiBweS0wLjUgcm91bmRlZC1mdWxsXFxcIj57cC5hZG1pbk5hbWV9PC9zcGFuPlxcbiAgICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPGgzIGNsYXNzTmFtZT1cXFwidGV4dC1iYXNlIHNtOnRleHQtNHhsIGZvbnQtYmxhY2sgdGV4dC13aGl0ZSBsZWFkaW5nLXRpZ2h0IGxpbmUtY2xhbXAtMlxcXCI+e3AudGl0bGV9PC9oMz5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LWdyYXktNDAwIHRleHQtWzEwcHhdIHNtOnRleHQteGwgbGluZS1jbGFtcC0zIHRleHQtanVzdGlmeVxcXCI+e3AuY29udGVudH08L3A+XFxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICkpfVxcbiAgICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICl9XFxuXFxuICAgICAgICB7Y3VycmVudFZpZXcgPT09ICdub3ZlbHMnICYmIChcXG4gICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJzcGFjZS15LTEyIHNtOnNwYWNlLXktMjQgYW5pbWF0ZS1mYWRlLWluXFxcIj5cXG4gICAgICAgICAgICAgIHtzZWxlY3RlZE1lZGlhID8gKFxcbiAgICAgICAgICAgICAgICA8U2VsZWN0ZWRNZWRpYSAvPlxcbiAgICAgICAgICAgICAgKSA6IChcXG4gICAgICAgICAgICAgICAgPD5cXG4gICAgICAgICAgICAgICAgICA8TWVkaWFSb3cgbGlzdD17Ym9va3MuZmlsdGVyKGIgPT4gYi5jYXRlZ29yeSA9PT0gJ3N1cGVyJyl9IHRpdGxlPXt0LnN1cGVyTm92ZWxzfSBzZXRTZWxlY3RlZE1lZGlhPXtzZXRTZWxlY3RlZE1lZGlhfSB0PXt0fSB0eXBlPVxcXCJib29rXFxcIiAvPlxcbiAgICAgICAgICAgICAgICAgIDxNZWRpYVJvdyBsaXN0PXtib29rcy5maWx0ZXIoYiA9PiBiLmNhdGVnb3J5ID09PSAnb3BlbicpfSB0aXRsZT17dC5mcmVlTm92ZWxzfSBzZXRTZWxlY3RlZE1lZGlhPXtzZXRTZWxlY3RlZE1lZGlhfSB0PXt0fSB0eXBlPVxcXCJib29rXFxcIiAvPlxcbiAgICAgICAgICAgICAgICA8Lz5cXG4gICAgICAgICAgICAgICl9XFxuICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICl9XFxuXFxuICAgICAgICB7Y3VycmVudFZpZXcgPT09ICdzZWFyY2gnICYmIDxTZWFyY2hWaWV3IC8+fVxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAnc2Vhc29uLXZpZXcnICYmIDxTZWFzb25WaWV3IC8+fVxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAnZm9ydW0nICYmIDxGb3J1bVZpZXcgLz59XFxuXFxuICAgICAgICB7Y3VycmVudFZpZXcgPT09ICdwcm9maWxlJyAmJiA8WW91ckFjY291bnQgLz59XFxuXFxuICAgICAgICB7Y3VycmVudFZpZXcgPT09ICdzdXBlci1naWFudCcgJiYgKFxcbiAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwibWF4LXctNHhsIG14LWF1dG8gc3BhY2UteS0xMCBhbmltYXRlLWZhZGUtaW4gcGItMjAgcHgtMlxcXCI+XFxuICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJ0ZXh0LWNlbnRlciBzcGFjZS15LTRcXFwiPlxcbiAgICAgICAgICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LTJ4bCBzbTp0ZXh0LTV4bCBmb250LWJsYWNrIHRleHQtd2hpdGUgbG9nby10ZXh0LWdsb3dcXFwiPnt0LnByZW1pdW19PC9oMj5cXG4gICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LWdyYXktNTAwIHRleHQtWzEwcHhdIHNtOnRleHQtc20gZm9udC1ibGFjayB1cHBlcmNhc2UgdHJhY2tpbmctd2lkZXN0XFxcIj57dC5zdWJzY3JpYmVQcm9tcHR9PC9wPlxcbiAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImdyaWQgZ2FwLTRcXFwiPlxcbiAgICAgICAgICAgICAgICB7cGxhbnMubWFwKHAgPT4gKFxcbiAgICAgICAgICAgICAgICAgIDxidXR0b24ga2V5PXtwLmlkfSBvbkNsaWNrPXsoKSA9PiBzZXRTaG93TG9naW4odHJ1ZSl9IGNsYXNzTmFtZT1cXFwiZmxleCBqdXN0aWZ5LWJldHdlZW4gaXRlbXMtY2VudGVyIHAtNCBzbTpwLTggYmctd2hpdGUvNSBib3JkZXIgYm9yZGVyLXdoaXRlLzEwIHJvdW5kZWQtMnhsIHNtOnJvdW5kZWQtWzNyZW1dIGhvdmVyOmJvcmRlci1yZWQtNjAwLzUwIHRyYW5zaXRpb24tYWxsIHRleHQtcmlnaHQgc2hhZG93LTJ4bFxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgPGRpdj5cXG4gICAgICAgICAgICAgICAgICAgICAgICA8aDQgY2xhc3NOYW1lPVxcXCJmb250LWJsYWNrIHRleHQtYmFzZSBzbTp0ZXh0LTN4bCB0ZXh0LXdoaXRlXFxcIj57cC5uYW1lfTwvaDQ+XFxuICAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVs4cHhdIHNtOnRleHQteHMgdGV4dC1ncmF5LTUwMCBmb250LWJsYWNrIHVwcGVyY2FzZSBtdC0xXFxcIj57cC5kdXJhdGlvbn0ge3RbcC51bml0XSB8fCBwLnVuaXR9PC9wPlxcbiAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJ0ZXh0LWxlZnRcXFwiPlxcbiAgICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC14bCBzbTp0ZXh0LTR4bCBmb250LWJsYWNrIHRleHQtcmVkLTYwMFxcXCI+e3AucHJpY2V9IDxzcGFuIGNsYXNzTmFtZT1cXFwidGV4dC1bMTBweF0gdXBwZXJjYXNlXFxcIj57dC5sZX08L3NwYW4+PC9wPlxcbiAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxcbiAgICAgICAgICAgICAgICApKX1cXG4gICAgICAgICAgICAgPC9kaXY+XFxuICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgKX1cXG5cXG4gICAgICAgIHtjdXJyZW50VmlldyA9PT0gJ2ZvcnVtJyAmJiA8Rm9ydW1WaWV3IC8+fVxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAnYWRtaW4nICYmIDxBZG1pblBhbmVsIC8+fVxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAnYWJvdXQtdXMnICYmIDxFeHRlbnNpdmVDb250ZW50IHRpdGxlPXt0LmFib3V0VXN9IGNvbnRlbnQ9e3QuZGlyID09PSAncnRsJyA/IFxcXCLZhtit2YYg2YXZhti12Kkg2LnZhdmE2KfZgjTYp9mE2KfZhtmK2YXZitiMINmG2LPYudmJINmE2KrZiNmB2YrYsSDYo9mB2LbZhCDYqtis2LHYqNipINmE2YXYtNin2YfYr9ipINin2YTYp9mG2YrZhdmKINmI2YLYsdin2KHYqSDYp9mE2LHZiNin2YrYp9iqINin2YTYrdi12LHZitipLiDZgdix2YrZgtmG2Kcg2YrYudmF2YQg2KjYrNivINmE2KrZiNmB2YrYsSDZhdit2KrZiNmJINi52KfZhNmKINin2YTYrNmI2K/YqSDZitmE2YrZgiDYqNis2YXZh9mI2LHZhtinINin2YTYudix2KjZii5cXFwiIDogXFxcIldlIGFyZSBBbmltZTRHaWFudCwgZGVkaWNhdGVkIHRvIHByb3ZpZGluZyB0aGUgYmVzdCBleHBlcmllbmNlIGZvciB3YXRjaGluZyBhbmltZSBhbmQgcmVhZGluZyBleGNsdXNpdmUgbm92ZWxzLiBPdXIgdGVhbSB3b3JrcyBoYXJkIHRvIHByb3ZpZGUgaGlnaC1xdWFsaXR5IGNvbnRlbnQgZm9yIG91ciBhdWRpZW5jZS5cXFwifSAvPn1cXG4gICAgICAgIHtjdXJyZW50VmlldyA9PT0gJ2NvbnRhY3QtdXMnICYmIDxFeHRlbnNpdmVDb250ZW50IHRpdGxlPXt0LmNvbnRhY3RVc30gY29udGVudD17dC5kaXIgPT09ICdydGwnID8gXFxcItmK2YXZg9mG2YPZhSDYp9mE2KrZiNin2LXZhCDZhdi52YbYpyDYudio2LEg2KfZhNmI2KfYqtiz2KfYqCDYo9mIINin2YTYqNix2YrYryDYp9mE2KXZhNmD2KrYsdmI2YbZiiDZhNij2Yog2KfYs9iq2YHYs9in2LHYp9iqINij2Ygg2K/YudmFINmB2YbZii4g2YbYrdmGINmH2YbYpyDZhNiu2K/Zhdiq2YPZhSDYudmE2Ykg2YXYr9in2LEg2KfZhNiz2KfYudipLlxcXFxuXFxcXG7ZiNin2KrYs9in2Kg6ICsyMDEyMzQ1Njc4OVxcXFxu2KfZhNio2LHZitivINin2YTYpdmE2YPYqtix2YjZhtmKOiBzdXBwb3J0QGFuaW1lNGdpYW50LmNvbVxcXCIgOiBcXFwiWW91IGNhbiBjb250YWN0IHVzIHZpYSBXaGF0c0FwcCBvciBlbWFpbCBmb3IgYW55IGlucXVpcmllcyBvciB0ZWNobmljYWwgc3VwcG9ydC4gV2UgYXJlIGhlcmUgdG8gc2VydmUgeW91IDI0LzcuXFxcXG5cXFxcbldoYXRzQXBwOiArMjAxMjM0NTY3ODlcXFxcbkVtYWlsOiBzdXBwb3J0QGFuaW1lNGdpYW50LmNvbVxcXCJ9IC8+fVxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAndGVybXMtY29uZGl0aW9ucycgJiYgPEV4dGVuc2l2ZUNvbnRlbnQgdGl0bGU9e3QudGVybXN9IGNvbnRlbnQ9e3QuZGlyID09PSAncnRsJyA/IFxcXCLYqNin2LPYqtiu2K/Yp9mF2YMg2YTZhdmI2YLYudmG2KfYjCDZgdil2YbZgyDYqtmI2KfZgdmCINi52YTZiSDYtNix2YjYtyDYp9mE2KfYs9iq2K7Yr9in2YUg2KfZhNiu2KfYtdipINio2YbYpy4g2YrZhdmG2Lkg2KfYs9iq2K7Yr9in2YUg2KfZhNmF2K3YqtmI2Ykg2YTYo9i62LHYp9i2INiq2KzYp9ix2YrYqSDYr9mI2YYg2KXYsNmGINmF2LPYqNmCLiDZhtit2YYg2YbYrdiq2YHYuCDYqNin2YTYrdmCINmB2Yog2KrYudiv2YrZhCDZh9iw2Ycg2KfZhNi02LHZiNi3INmB2Yog2KPZiiDZiNmC2KouXFxcIiA6IFxcXCJCeSB1c2luZyBvdXIgc2l0ZSwgeW91IGFncmVlIHRvIG91ciB0ZXJtcyBvZiB1c2UuIEl0IGlzIHByb2hpYml0ZWQgdG8gdXNlIHRoZSBjb250ZW50IGZvciBjb21tZXJjaWFsIHB1cnBvc2VzIHdpdGhvdXQgcHJpb3IgcGVybWlzc2lvbi4gV2UgcmVzZXJ2ZSB0aGUgcmlnaHQgdG8gbW9kaWZ5IHRoZXNlIHRlcm1zIGF0IGFueSB0aW1lLlxcXCJ9IC8+fVxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAncHJpdmFjeS1wb2xpY3knICYmIDxFeHRlbnNpdmVDb250ZW50IHRpdGxlPXt0LnByaXZhY3lQb2xpY3l9IGNvbnRlbnQ9e3QuZGlyID09PSAncnRsJyA/IFxcXCLZhtit2YYg2YbYrdiq2LHZhSDYrti12YjYtdmK2KrZg9mFINmI2YbZhNiq2LLZhSDYqNit2YXYp9mK2Kkg2KjZitin2YbYp9iq2YPZhSDYp9mE2LTYrti12YrYqS4g2YbYs9iq2K7Yr9mFINmF2YTZgdin2Kog2KrYudix2YrZgSDYp9mE2KfYsdiq2KjYp9i3INmE2KrYrdiz2YrZhiDYqtis2LHYqNipINin2YTZhdiz2KrYrtiv2YUg2YHZgti3LiDZhNinINmG2YLZiNmFINio2YXYtNin2LHZg9ipINio2YrYp9mG2KfYqtmD2YUg2YXYuSDYo9mKINi32LHZgSDYq9in2YTYqy5cXFwiIDogXFxcIldlIHJlc3BlY3QgeW91ciBwcml2YWN5IGFuZCBhcmUgY29tbWl0dGVkIHRvIHByb3RlY3RpbmcgeW91ciBwZXJzb25hbCBkYXRhLiBXZSB1c2UgY29va2llcyB0byBpbXByb3ZlIHRoZSB1c2VyIGV4cGVyaWVuY2Ugb25seS4gV2UgZG8gbm90IHNoYXJlIHlvdXIgZGF0YSB3aXRoIGFueSB0aGlyZCBwYXJ0eS5cXFwifSAvPn1cXG4gICAgICAgIFxcbiAgICAgICAge2N1cnJlbnRWaWV3ID09PSAnbm90aWZpY2F0aW9ucycgJiYgKFxcbiAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcIm1heC13LTR4bCBteC1hdXRvIHNwYWNlLXktOCBhbmltYXRlLWZhZGUtaW4gcGItMjAgcHgtMlxcXCI+XFxuICAgICAgICAgICAgICA8aDIgY2xhc3NOYW1lPVxcXCJ0ZXh0LXhsIGZvbnQtYmxhY2sgYm9yZGVyLXItOCBib3JkZXItcmVkLTYwMCBwci00IHVwcGVyY2FzZSB0ZXh0LXdoaXRlXFxcIj57dC5ub3RpZmljYXRpb25zfTwvaDI+XFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cXFwiZ3JpZCBnYXAtNCBzbTpnYXAtNlxcXCI+XFxuICAgICAgICAgICAgICAgIHtub3RpZmljYXRpb25zLm1hcChuID0+IChcXG4gICAgICAgICAgICAgICAgICAgPGRpdiBrZXk9e24uaWR9IGNsYXNzTmFtZT1cXFwiZ2xhc3MtZWZmZWN0IHAtNCBzbTpwLTggcm91bmRlZC0yeGwgc206cm91bmRlZC1bM3JlbV0gYm9yZGVyIGJvcmRlci13aGl0ZS81IGZsZXggZ2FwLTQgc206Z2FwLTggc2hhZG93LTJ4bCBpdGVtcy1zdGFydFxcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVxcXCJmbGV4LTEgc3BhY2UteS0xIHNtOnNwYWNlLXktM1xcXCI+XFxuICAgICAgICAgICAgICAgICAgICAgICAgIDxoMyBjbGFzc05hbWU9XFxcImZvbnQtYmxhY2sgdGV4dC1zbSBzbTp0ZXh0LXhsIHRleHQtd2hpdGVcXFwiPntuLnRpdGxlfTwvaDM+XFxuICAgICAgICAgICAgICAgICAgICAgICAgIDxwIGNsYXNzTmFtZT1cXFwidGV4dC1ncmF5LTQwMCB0ZXh0LVsxMHB4XSBzbTp0ZXh0LWJhc2UgbGVhZGluZy1yZWxheGVkXFxcIj57bi5tZXNzYWdlfTwvcD5cXG4gICAgICAgICAgICAgICAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVs3cHhdIHRleHQtZ3JheS02MDAgZm9udC1ibGFjayB1cHBlcmNhc2VcXFwiPntuZXcgRGF0ZShuLnRpbWVzdGFtcCkudG9Mb2NhbGVEYXRlU3RyaW5nKCl9PC9wPlxcbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgICAgICAge2lzQWRtaW4gJiYgPGJ1dHRvbiBvbkNsaWNrPXsoKSA9PiBkZWxldGVEb2MoZG9jKGRiLCAnbm90aWZpY2F0aW9ucycsIG4uaWQpKX0gY2xhc3NOYW1lPVxcXCJ0ZXh0LXJlZC01MDAgcC0xXFxcIj48VHJhc2gyIHNpemU9ezE0fS8+PC9idXR0b24+fVxcbiAgICAgICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgICAgICAgKSl9XFxuICAgICAgICAgICAgICA8L2Rpdj5cXG4gICAgICAgICAgIDwvZGl2PlxcbiAgICAgICAgKX1cXG4gICAgICA8L21haW4+XFxuXFxuICAgICAgPG5hdiBjbGFzc05hbWU9XFxcImZpeGVkIGJvdHRvbS0wIGxlZnQtMCByaWdodC0wIHotWzQwMF0gYmctYmxhY2svNzAgYmFja2Ryb3AtYmx1ci0zeGwgYm9yZGVyLXQgYm9yZGVyLXdoaXRlLzUgcHgtMSBzbTpweC02IHBiLTYgcHQtMyBmbGV4IGp1c3RpZnktYXJvdW5kIGl0ZW1zLWNlbnRlciBzaGFkb3ctWzBfLTEwcHhfMzBweF9yZ2JhKDAsMCwwLDAuNSldXFxcIj5cXG4gICAgICAgIHtbXFxuICAgICAgICAgIHsgaWQ6ICdob21lJywgaWNvbjogSG9tZSwgbGFiZWw6IHQuaG9tZSB9LFxcbiAgICAgICAgICB7IGlkOiAncG9zdHMtbGlzdCcsIGljb246IE5ld3NwYXBlciwgbGFiZWw6IHQucG9zdHNUaXRsZSB9LFxcbiAgICAgICAgICB7IGlkOiAnc3VwZXItZ2lhbnQnLCBpY29uOiBGbGFtZSwgbGFiZWw6IHQucHJlbWl1bSB9LFxcbiAgICAgICAgICB7IGlkOiAncHJvZmlsZScsIGljb246IFVzZXJDaXJjbGUsIGxhYmVsOiB0LnlvdXJBY2NvdW50IH0sXFxuICAgICAgICAgIHsgaWQ6ICdub3ZlbHMnLCBpY29uOiBCb29rT3BlbiwgbGFiZWw6IHQubm92ZWxzIH0sXFxuICAgICAgICAgIHsgaWQ6ICdmb3J1bScsIGljb246IE1lc3NhZ2VTcXVhcmUsIGxhYmVsOiB0LmZvcnVtIH0sXFxuICAgICAgICAgIHsgaWQ6ICdub3RpZmljYXRpb25zJywgaWNvbjogQmVsbCwgbGFiZWw6IHQubm90aWZpY2F0aW9ucyB9XFxuICAgICAgICBdLm1hcChpdGVtID0+IChcXG4gICAgICAgICAgPGJ1dHRvbiBrZXk9e2l0ZW0uaWR9IG9uQ2xpY2s9eygpID0+IHNldFZpZXcoaXRlbS5pZCBhcyBhbnkpfSBjbGFzc05hbWU9e2BmbGV4IGZsZXgtY29sIGl0ZW1zLWNlbnRlciBnYXAtMSB0cmFuc2l0aW9uLWFsbCBkdXJhdGlvbi0zMDAgYWN0aXZlOnNjYWxlLTkwICR7Y3VycmVudFZpZXcgPT09IGl0ZW0uaWQgfHwgKGl0ZW0uaWQgPT09ICdob21lJyAmJiBjdXJyZW50VmlldyA9PT0gJ3Bvc3QtdmlldycpIHx8IChpdGVtLmlkID09PSAncG9zdHMtbGlzdCcgJiYgY3VycmVudFZpZXcgPT09ICdwb3N0LXZpZXcnKSA/ICd0ZXh0LXJlZC02MDAgc2NhbGUtMTEwJyA6ICd0ZXh0LWdyYXktNTAwIGhvdmVyOnRleHQtd2hpdGUnfWB9PlxcbiAgICAgICAgICAgIDxpdGVtLmljb24gc2l6ZT17Y3VycmVudFZpZXcgPT09IGl0ZW0uaWQgPyAyMiA6IDE2fSBmaWxsPXtjdXJyZW50VmlldyA9PT0gaXRlbS5pZCB8fCAoaXRlbS5pZCA9PT0gJ2hvbWUnICYmIGN1cnJlbnRWaWV3ID09PSAncG9zdC12aWV3JykgfHwgKGl0ZW0uaWQgPT09ICdwb3N0cy1saXN0JyAmJiBjdXJyZW50VmlldyA9PT0gJ3Bvc3QtdmlldycpID8gXFxcImN1cnJlbnRDb2xvclxcXCIgOiBcXFwibm9uZVxcXCJ9IC8+XFxuICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPXtgdGV4dC1bNXB4XSBzbTp0ZXh0LVs5cHhdIGZvbnQtYmxhY2sgdXBwZXJjYXNlIHRyYWNraW5nLXdpZGVyIHRyYW5zaXRpb24tYWxsICR7Y3VycmVudFZpZXcgPT09IGl0ZW0uaWQgPyAnb3BhY2l0eS0xMDAnIDogJ29wYWNpdHktNjAnfWB9PntpdGVtLmxhYmVsfTwvc3Bhbj5cXG4gICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICApKX1cXG4gICAgICA8L25hdj5cXG5cXG4gICAgICB7c2hvd0xvZ2luICYmIDxKb2luUG9ydGFsIG9uQ2xvc2U9eygpID0+IHNldFNob3dMb2dpbihmYWxzZSl9IC8+fVxcblxcbiAgICAgIHshY29va2llQWNjZXB0ZWQgJiYgKFxcbiAgICAgICAgPGRpdiBjbGFzc05hbWU9XFxcImZpeGVkIGJvdHRvbS0yNCBsZWZ0LTQgcmlnaHQtNCB6LVs1MDBdIGJnLWJsYWNrLzkwIGJhY2tkcm9wLWJsdXItM3hsIGJvcmRlciBib3JkZXItd2hpdGUvMTAgcC00IHJvdW5kZWQtMnhsIGZsZXggZmxleC1jb2wgc206ZmxleC1yb3cgaXRlbXMtY2VudGVyIGp1c3RpZnktYmV0d2VlbiBnYXAtNCBhbmltYXRlLWZhZGUtaW5cXFwiPlxcbiAgICAgICAgICAgPHAgY2xhc3NOYW1lPVxcXCJ0ZXh0LVsxMHB4XSBzbTp0ZXh0LXhzIHRleHQtZ3JheS00MDAgdGV4dC1jZW50ZXIgc206dGV4dC1yaWdodFxcXCI+e3QuY29va2llQ29uc2VudH08L3A+XFxuICAgICAgICAgICA8YnV0dG9uIG9uQ2xpY2s9eygpID0+IHsgc2V0Q29va2llQWNjZXB0ZWQodHJ1ZSk7IGxvY2FsU3RvcmFnZS5zZXRJdGVtKCdjb29raWVfYWNjZXB0ZWQnLCAndHJ1ZScpOyB9fSBjbGFzc05hbWU9XFxcImJnLXJlZC02MDAgcHgtNiBweS0yIHJvdW5kZWQteGwgZm9udC1ibGFjayB0ZXh0LXdoaXRlIHRleHQtWzEwcHhdIHVwcGVyY2FzZSBzaGFkb3ctbGdcXFwiPlxcbiAgICAgICAgICAgICAge3QuYWNjZXB0fVxcbiAgICAgICAgICAgPC9idXR0b24+XFxuICAgICAgICA8L2Rpdj5cXG4gICAgICApfVxcblxcbiAgICAgIHtzZWxlY3RlZE1lZGlhICYmIDxTZWxlY3RlZE1lZGlhIC8+fVxcbiAgICA8L2Rpdj5cXG4gICk7XFxufVxcblxcbmV4cG9ydCBkZWZhdWx0IGZ1bmN0aW9uIEFwcCgpIHtcXG4gIHJldHVybiAoXFxuICAgIDxBcHBQcm92aWRlcj5cXG4gICAgICA8QXBwQ29udGVudCAvPlxcbiAgICA8L0FwcFByb3ZpZGVyPlxcbiAgKTtcXG59XCIiXSwiZmlsZSI6Ii9hcHAvYXBwbGV0L0FwcC50c3gifQ==