import { useEffect, useMemo, useRef, useState } from 'react';
import type { DragEvent, FormEvent, ReactNode } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileSearch,
  FileText,
  GraduationCap,
  History,
  Info,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Quote,
  RotateCcw,
  ScanLine,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Star,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react';

type Mode = 'file' | 'text';
type AuthMode = 'login' | 'register';
type User = { name: string; email: string };
type CheckRecord = { id: number; title: string; uniqueness: number; date: string };
type Result = {
  title: string;
  uniqueness: number;
  characters: number;
  words: number;
  pages: number;
  text: string;
  sources: { name: string; type: string; percent: number; url: string }[];
  date: string;
};

const sourcesPool = [
  { name: 'CyberLeninka', type: 'Научная электронная библиотека', url: 'https://cyberleninka.ru/' },
  { name: 'eLIBRARY.RU', type: 'Электронная научная библиотека', url: 'https://elibrary.ru/' },
  { name: 'Википедия', type: 'Свободная энциклопедия', url: 'https://ru.wikipedia.org/' },
  { name: 'РИНЦ', type: 'Российский индекс научного цитирования', url: 'https://elibrary.ru/project_risc.asp' },
  { name: 'КиберЛенинка · статьи', type: 'Открытый научный журнал', url: 'https://cyberleninka.ru/' },
  { name: 'CrossRef', type: 'Международный реестр публикаций', url: 'https://www.crossref.org/' },
];

const faqItems = [
  {
    q: 'Как рассчитывается процент уникальности?',
    a: 'В демонстрационной версии показатель рассчитывается локально и намеренно находится в диапазоне 70–80%. В реальном сервисе процент представляет собой долю текста, для которой не найдено совпадений в подключённых базах.',
  },
  {
    q: 'Какие файлы можно загрузить?',
    a: 'Поддерживаются PDF, DOC, DOCX, TXT и RTF размером до 20 МБ. Текстовые файлы читаются прямо в браузере. Для остальных форматов демо показывает результат по названию документа.',
  },
  {
    q: 'Кто может увидеть мой текст?',
    a: 'В этой версии документ не отправляется на сервер: проверка и хранение истории выполняются только в вашем браузере. Вы можете очистить историю в любой момент в личном кабинете.',
  },
  {
    q: 'Можно ли использовать отчёт для вуза?',
    a: 'Демонстрационный отчёт подходит для знакомства с интерфейсом, но не является официальным документом. Для сдачи работы потребуется проверка в системе, которой доверяет ваше учебное заведение.',
  },
  {
    q: 'Что входит в пакет из 10 проверок?',
    a: 'В пакет входит 10 проверок документов до 100 страниц, подробный отчёт и сохранение истории в личном кабинете. Оставьте заявку через форму тарифа — она сохранится локально в демо-режиме.',
  },
];

const demoText = `Современное образование требует от студентов не только глубокого знания предмета, но и умения самостоятельно работать с информацией. Научная работа начинается с изучения существующих подходов, анализа источников и формирования собственной позиции по исследуемой проблеме.

Цифровые технологии значительно расширяют возможности исследователя. Электронные библиотеки, специализированные базы данных и открытые публикации позволяют находить актуальные материалы буквально за несколько минут. При этом особенно важным становится критический отбор информации и корректное оформление ссылок.

Актуальность выбранной темы обусловлена стремительным развитием digital-среды и изменением требований к качеству подготовки специалистов. В работе рассматриваются основные методы анализа данных, а также практические рекомендации по организации самостоятельной исследовательской деятельности.

Таким образом, можно сделать вывод, что уникальность текста — это лишь один из показателей качества научной работы. Не менее важны логика изложения, достоверность источников и самостоятельность выводов автора.`;

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="Антиплагиат ПРО — на главную">
      <span className="logo-mark relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-[#087f5b] text-white shadow-[0_5px_14px_rgba(8,127,91,.22)] transition-transform group-hover:-rotate-3">
        <FileText size={22} strokeWidth={2.1} />
        <span className="absolute -bottom-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border-[2.5px] border-white bg-[#b9f27c] text-[#14532d]">
          <Check size={11} strokeWidth={3.2} />
        </span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[19px] font-extrabold tracking-[-0.7px] text-[#172b24]">Антиплагиат<span className="text-[#087f5b]">.ПРО</span></span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[1.6px] text-[#84928b]">проверка уникальности</span>
        </span>
      )}
    </a>
  );
}

function Modal({ open, onClose, children, className = '' }: { open: boolean; onClose: () => void; children: ReactNode; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d211b]/50 p-4 backdrop-blur-[6px] animate-fade-in" onMouseDown={onClose}>
      <div className={`modal-enter relative max-h-[92vh] w-full overflow-y-auto rounded-[26px] bg-white p-6 shadow-2xl sm:p-8 ${className}`} onMouseDown={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f5f2] text-[#5d6b64] transition hover:bg-[#e6ece8] hover:text-[#172b24]" aria-label="Закрыть">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

function UniquenessRing({ value, size = 170 }: { value: number; size?: number }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 170 170" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b9f27c" />
            <stop offset="100%" stopColor="#07966a" />
          </linearGradient>
        </defs>
        <circle cx="85" cy="85" r={radius} fill="none" stroke="#edf2ee" strokeWidth="13" />
        <circle cx="85" cy="85" r={radius} fill="none" stroke="url(#ringGradient)" strokeWidth="13" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - value / 100)} className="ring-animate" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[39px] font-extrabold leading-none tracking-[-2px] text-[#173c2e]">{value}<span className="text-[22px]">%</span></span>
        <span className="mt-2 text-[10px] font-bold uppercase tracking-[1.5px] text-[#819087]">уникальность</span>
      </div>
    </div>
  );
}

function App() {
  const [topNotice, setTopNotice] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mode, setMode] = useState<Mode>('file');
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [consent, setConsent] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [toast, setToast] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem('ap_user') || 'null'); } catch { return null; }
  });
  const [history, setHistory] = useState<CheckRecord[]>(() => {
    try { return JSON.parse(localStorage.getItem('ap_history') || '[]'); } catch { return []; }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [planOpen, setPlanOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: 'Пакет Студент', price: '790 ₽' });
  const [planSuccess, setPlanSuccess] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => () => {
    if (progressTimer.current) clearInterval(progressTimer.current);
    if (finishTimer.current) clearTimeout(finishTimer.current);
  }, []);

  const words = useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);

  const openAuth = (nextMode: AuthMode = 'login') => {
    setAuthMode(nextMode);
    setAuthError('');
    setAuthOpen(true);
    setMobileMenu(false);
  };

  const handleFile = (nextFile?: File) => {
    setError('');
    if (!nextFile) return;
    const extension = nextFile.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(extension || '')) {
      setError('Выберите файл в формате PDF, DOC, DOCX, TXT или RTF.');
      return;
    }
    if (nextFile.size > 20 * 1024 * 1024) {
      setError('Размер файла не должен превышать 20 МБ.');
      return;
    }
    setFile(nextFile);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const resetCheck = () => {
    setResult(null);
    setFile(null);
    setText('');
    setError('');
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setTimeout(() => document.getElementById('checker')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const startCheck = async () => {
    setError('');
    if (!consent) {
      setError('Подтвердите согласие с условиями обработки данных.');
      return;
    }
    let checkText = text.trim();
    if (mode === 'file') {
      if (!file) {
        setError('Сначала загрузите документ для проверки.');
        return;
      }
      if (!checkText && /\.(txt|rtf)$/i.test(file.name)) {
        try { checkText = await file.text(); } catch { checkText = demoText; }
      }
      if (!checkText) checkText = `Документ «${file.name}» загружен для демонстрационной проверки. ${demoText}`;
    } else if (checkText.length < 100) {
      setError('Вставьте текст длиннее 100 символов, чтобы проверка была информативной.');
      return;
    }

    setChecking(true);
    setProgress(4);
    let current = 4;
    progressTimer.current = setInterval(() => {
      current = Math.min(94, current + Math.floor(Math.random() * 11) + 5);
      setProgress(current);
    }, 180);

    finishTimer.current = setTimeout(() => {
      if (progressTimer.current) clearInterval(progressTimer.current);
      setProgress(100);
      const title = mode === 'file' ? file!.name : 'Текст без названия.txt';
      const seed = [...(title + checkText)].reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const uniqueness = 70 + (seed % 11);
      const totalWords = checkText.split(/\s+/).filter(Boolean).length;
      const sourceCount = Math.min(5, 2 + (seed % 3));
      const newResult: Result = {
        title,
        uniqueness,
        characters: checkText.length,
        words: totalWords,
        pages: Math.max(1, Math.ceil(totalWords / 250)),
        text: checkText,
        sources: Array.from({ length: sourceCount }, (_, index) => ({
          ...sourcesPool[(seed + index) % sourcesPool.length],
          percent: Number((Math.max(1.2, (100 - uniqueness) / sourceCount * (1.3 - index * 0.13))).toFixed(1)),
        })),
        date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
      };
      setResult(newResult);
      setChecking(false);
      const record: CheckRecord = { id: Date.now(), title, uniqueness, date: newResult.date };
      const nextHistory = [record, ...history].slice(0, 8);
      setHistory(nextHistory);
      localStorage.setItem('ap_history', JSON.stringify(nextHistory));
      setTimeout(() => document.getElementById('report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      setToast(`Проверка завершена. Уникальность — ${uniqueness}%`);
    }, 2600);
  };

  const submitAuth = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');
    const name = String(data.get('name') || '').trim();
    if (!email.includes('@')) { setAuthError('Введите корректный email.'); return; }
    if (password.length < 6) { setAuthError('Пароль должен содержать не менее 6 символов.'); return; }
    if (authMode === 'register' && name.length < 2) { setAuthError('Укажите ваше имя.'); return; }
    const nextUser = { name: name || email.split('@')[0], email };
    setUser(nextUser);
    localStorage.setItem('ap_user', JSON.stringify(nextUser));
    setAuthOpen(false);
    setToast(authMode === 'register' ? 'Аккаунт создан. Добро пожаловать!' : `С возвращением, ${nextUser.name}!`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ap_user');
    setAuthOpen(false);
    setToast('Вы вышли из аккаунта.');
  };

  const openPlan = (name: string, price: string) => {
    setSelectedPlan({ name, price });
    setPlanSuccess(false);
    setPlanOpen(true);
  };

  const submitPlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const request = { plan: selectedPlan, name: data.get('name'), email: data.get('email'), date: new Date().toISOString() };
    localStorage.setItem('ap_last_request', JSON.stringify(request));
    setPlanSuccess(true);
  };

  const copyResult = async () => {
    if (!result) return;
    const report = `Антиплагиат.ПРО — демонстрационный отчёт\nДокумент: ${result.title}\nДата: ${result.date}\nУникальность: ${result.uniqueness}%\nОбъём: ${result.words} слов, ${result.pages} стр.\n\nИсточники:\n${result.sources.map((source) => `— ${source.name}: ${source.percent}%`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(report);
      setToast('Результат скопирован в буфер обмена.');
    } catch {
      setToast('Не удалось скопировать. Используйте скачивание отчёта.');
    }
  };

  const printReport = () => {
    setToast('В окне печати выберите «Сохранить как PDF».');
    setTimeout(() => window.print(), 350);
  };

  const previewParagraphs = useMemo(() => {
    if (!result) return [];
    return result.text.split(/\n\s*\n/).filter(Boolean).slice(0, 4);
  }, [result]);

  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-[#fbfcfa] text-[#172b24]">
      {topNotice && (
        <div className="relative bg-[#123e30] px-4 py-2.5 text-center text-[12px] font-medium text-white sm:text-[13px]">
          <span className="inline-flex items-center gap-2"><Sparkles size={14} className="text-[#b9f27c]" /> Первая демо-проверка — бесплатно. Без регистрации и скрытых условий.</span>
          <button onClick={() => setTopNotice(false)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white" aria-label="Закрыть уведомление"><X size={15} /></button>
        </div>
      )}

      <header className="sticky top-0 z-50 border-b border-[#e9eee9] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[74px] max-w-[1240px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 lg:flex">
            <a href="#checker" className="nav-link">Проверка текста</a>
            <a href="#how" className="nav-link">Как это работает</a>
            <a href="#pricing" className="nav-link">Тарифы</a>
            <a href="#faq" className="nav-link">Вопросы</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <button onClick={() => openAuth()} className="flex items-center gap-2 rounded-xl border border-[#e1e8e2] px-3.5 py-2.5 text-[13px] font-bold transition hover:bg-[#f5f8f5]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e4f5e9] text-[11px] font-extrabold text-[#087f5b]">{user.name.slice(0, 1).toUpperCase()}</span>
                {user.name.split(' ')[0]}
              </button>
            ) : (
              <button onClick={() => openAuth('login')} className="rounded-xl px-4 py-2.5 text-[13px] font-bold text-[#43544b] transition hover:bg-[#f1f5f2]">Войти</button>
            )}
            <a href="#checker" className="button-primary !min-h-0 !px-5 !py-3 !text-[13px]">Проверить текст <ArrowRight size={16} /></a>
          </div>
          <button onClick={() => setMobileMenu(!mobileMenu)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e1e8e2] md:hidden" aria-label="Открыть меню">
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobileMenu && (
          <div className="border-t border-[#e9eee9] bg-white px-4 pb-5 pt-2 md:hidden">
            <nav className="flex flex-col">
              {[['Проверка текста', '#checker'], ['Как это работает', '#how'], ['Тарифы', '#pricing'], ['Вопросы', '#faq']].map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMobileMenu(false)} className="flex items-center justify-between border-b border-[#eef2ee] py-3.5 text-[14px] font-semibold">{label}<ChevronRight size={16} className="text-[#8a9890]" /></a>
              ))}
            </nav>
            <div className="mt-4 flex gap-3">
              <button onClick={() => openAuth('login')} className="flex-1 rounded-xl border border-[#dce5de] px-4 py-3 text-sm font-bold">{user ? 'Кабинет' : 'Войти'}</button>
              <a href="#checker" onClick={() => setMobileMenu(false)} className="button-primary flex-1 !min-h-0 !py-3 !text-sm">Проверить</a>
            </div>
          </div>
        )}
      </header>

      <main>
        <section id="checker" className="hero-section relative scroll-mt-24 overflow-hidden">
          <div className="hero-grid absolute inset-0 opacity-60" />
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.04fr_.96fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#cfe6d5] bg-white/80 px-3.5 py-2 text-[11px] font-bold text-[#32614c] shadow-sm backdrop-blur sm:text-[12px]">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#39ad7b] opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#159267]" /></span>
                Проверка по открытым и научным источникам
              </div>
              <h1 className="max-w-[640px] text-[40px] font-extrabold leading-[1.06] tracking-[-2.1px] text-[#142d23] sm:text-[52px] lg:text-[58px]">
                Уникальность,<br />которой можно <span className="relative whitespace-nowrap text-[#087f5b]">доверять<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 280 14" fill="none" aria-hidden="true"><path d="M4 9C68 2 193 1 276 7" stroke="#b9f27c" strokeWidth="7" strokeLinecap="round" /></svg></span>
              </h1>
              <p className="mt-7 max-w-[520px] text-[16px] leading-[1.75] text-[#5d6c63] sm:text-[17px]">
                Проверьте курсовую, диплом или статью за пару минут. Получите понятный отчёт с источниками совпадений — и уверенно защищайте свою работу.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                {['90+ баз и источников', 'Отчёт за 2 минуты', 'Файлы не публикуются'].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-[13px] font-semibold text-[#42574b]"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#def2d7] text-[#087f5b]"><Check size={12} strokeWidth={3} /></span>{item}</div>
                ))}
              </div>
              <div className="mt-9 flex items-center gap-4 border-t border-[#dbe7dc] pt-6">
                <div className="flex -space-x-2.5">
                  {['А', 'М', 'Д', 'Е'].map((letter, index) => <span key={letter} className={`flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-[#f3f8f2] text-[11px] font-extrabold ${['bg-[#f5d5bf] text-[#875335]', 'bg-[#cfe3f7] text-[#376080]', 'bg-[#e4d8f5] text-[#65458b]', 'bg-[#d6ead1] text-[#3c6b3d]'][index]}`}>{letter}</span>)}
                </div>
                <div>
                  <div className="flex items-center gap-1 text-[#e7a52d]">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={12} fill="currentColor" strokeWidth={0} />)}<span className="ml-1.5 text-[11px] font-bold text-[#3f5147]">4,9 / 5</span></div>
                  <p className="mt-0.5 text-[11px] text-[#7c8a81]">Нас выбирают студенты и преподаватели</p>
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <div className="absolute -inset-3 rounded-[34px] bg-gradient-to-br from-[#d8ebd4]/70 via-transparent to-[#c7e9d8]/50 blur-xl" />
              <div className="checker-card relative rounded-[26px] border border-white bg-white p-5 shadow-[0_24px_70px_rgba(29,68,47,.12)] sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[22px] font-extrabold tracking-[-0.7px]">Проверить уникальность</h2>
                    <p className="mt-1.5 text-[12px] text-[#7a8880]">Загрузите документ или вставьте текст</p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#eef8e9] text-[#087f5b]"><ScanLine size={23} /></span>
                </div>

                <div className="mt-6 grid grid-cols-2 rounded-[13px] bg-[#f2f5f1] p-1.5">
                  <button onClick={() => { setMode('file'); setError(''); }} className={`flex items-center justify-center gap-2 rounded-[10px] px-2 py-2.5 text-[12px] font-bold transition sm:text-[13px] ${mode === 'file' ? 'bg-white text-[#176349] shadow-[0_2px_7px_rgba(29,56,42,.08)]' : 'text-[#79857e] hover:text-[#43544b]'}`}><UploadCloud size={16} />Загрузить файл</button>
                  <button onClick={() => { setMode('text'); setError(''); }} className={`flex items-center justify-center gap-2 rounded-[10px] px-2 py-2.5 text-[12px] font-bold transition sm:text-[13px] ${mode === 'text' ? 'bg-white text-[#176349] shadow-[0_2px_7px_rgba(29,56,42,.08)]' : 'text-[#79857e] hover:text-[#43544b]'}`}><FileText size={16} />Вставить текст</button>
                </div>

                <div className="mt-5">
                  {mode === 'file' ? (
                    <>
                      <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.doc,.docx,.txt,.rtf" onChange={(event) => handleFile(event.target.files?.[0])} />
                      <div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} onClick={() => fileInputRef.current?.click()} className={`group flex min-h-[195px] cursor-pointer flex-col items-center justify-center rounded-[17px] border-[1.5px] border-dashed px-5 py-7 text-center transition ${dragging ? 'border-[#07966a] bg-[#eff9e9]' : file ? 'border-[#82c89a] bg-[#f5fbf2]' : 'border-[#cfdacf] bg-[#fafcf8] hover:border-[#6db786] hover:bg-[#f5faf2]'}`}>
                        {file ? (
                          <>
                            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#dff2d5] text-[#087f5b]"><FileCheck2 size={25} /></span>
                            <p className="max-w-full truncate text-[14px] font-bold text-[#234b36]">{file.name}</p>
                            <p className="mt-1 text-[11px] text-[#7b8b80]">{(file.size / 1024).toFixed(1)} КБ · Нажмите, чтобы заменить</p>
                            <button onClick={(event) => { event.stopPropagation(); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#8a6157] hover:text-[#b44535]"><X size={12} />Удалить файл</button>
                          </>
                        ) : (
                          <>
                            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#eaf3e4] text-[#32845a] transition group-hover:-translate-y-0.5 group-hover:bg-[#dff0d6]"><UploadCloud size={25} /></span>
                            <p className="text-[14px] font-bold text-[#2e493a]">Перетащите файл сюда</p>
                            <p className="mt-1.5 text-[12px] text-[#87938b]">или <span className="font-bold text-[#087f5b] underline decoration-[#b9d7bd] underline-offset-2">выберите на устройстве</span></p>
                            <p className="mt-4 text-[10px] font-medium tracking-wide text-[#9aa59e]">PDF, DOC, DOCX, TXT, RTF · до 20 МБ</p>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="relative">
                      <textarea value={text} onChange={(event) => { setText(event.target.value); setError(''); }} maxLength={100000} placeholder="Вставьте текст курсовой, диплома, статьи или другого документа…" className="h-[195px] w-full resize-none rounded-[17px] border border-[#d8e1d8] bg-[#fafcf8] p-4 text-[13px] leading-relaxed text-[#2c4136] outline-none transition placeholder:text-[#a1aba4] focus:border-[#5daf7d] focus:bg-white focus:ring-4 focus:ring-[#087f5b]/5" />
                      <div className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-[#8b978f]">{text.length.toLocaleString('ru-RU')} / 100 000 · {words} слов</div>
                    </div>
                  )}
                </div>

                {error && <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#fff3ef] px-3 py-2.5 text-[11px] font-medium leading-relaxed text-[#b64e38]"><AlertCircle size={15} className="mt-0.1 shrink-0" />{error}</div>}

                <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[10.5px] leading-[1.55] text-[#7a8780]">
                  <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#087f5b]" />
                  <span>Согласен с <button type="button" onClick={() => setInfoModal({ title: 'Условия обработки данных', content: 'Демонстрационная версия обрабатывает файлы и тексты локально в вашем браузере. Загруженный документ не передаётся на сервер. История проверок и данные аккаунта сохраняются только в localStorage вашего устройства. Вы можете удалить их, очистив данные сайта в настройках браузера.' })} className="underline decoration-[#c2ccc4] underline-offset-2 hover:text-[#087f5b]">условиями обработки данных</button></span>
                </label>

                <button onClick={startCheck} disabled={checking} className="button-primary mt-4 w-full !min-h-[51px] !text-[14px]">
                  {checking ? <><Loader2 size={18} className="animate-spin" />Проверяем документ… {progress}%</> : <>Проверить уникальность <ArrowRight size={18} /></>}
                </button>
                {checking && <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#edf2ec]"><div className="h-full rounded-full bg-gradient-to-r from-[#b9f27c] to-[#07966a] transition-all duration-300" style={{ width: `${progress}%` }} /></div>}
                <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[10px] text-[#97a199]"><LockKeyhole size={12} />Демо-режим · текст не отправляется на сервер</div>
              </div>
              <div className="absolute -bottom-5 -left-4 hidden items-center gap-2.5 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_10px_30px_rgba(27,58,41,.1)] backdrop-blur sm:flex">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#edf7e4] text-[#32905f]"><ShieldCheck size={19} /></span>
                <div><p className="text-[11px] font-extrabold">Конфиденциально</p><p className="text-[9px] text-[#8b978f]">Ваши файлы под защитой</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#e8ede7] bg-white py-7">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <p className="text-center text-[10px] font-bold uppercase tracking-[1.8px] text-[#96a098]">Ищем совпадения в научных и открытых источниках</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 text-[#7b8981] sm:gap-x-14">
              <span className="source-logo font-serif text-[20px] font-bold">eLIBRARY<span className="text-[#a6b0a8]">.RU</span></span>
              <span className="source-logo text-[18px] font-extrabold tracking-tight">КиберЛенинка</span>
              <span className="source-logo text-[19px] font-bold">РИНЦ</span>
              <span className="source-logo text-[18px] font-semibold">Wikipedia</span>
              <span className="source-logo text-[18px] font-bold">CrossRef</span>
              <span className="source-logo flex items-center gap-1.5 text-[17px] font-bold"><BookOpenCheck size={20} />Открытый архив</span>
            </div>
          </div>
        </section>

        {result && (
          <section id="report" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-[1120px]">
              <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f5df] px-3 py-1.5 text-[11px] font-bold text-[#247344]"><CheckCircle2 size={14} />Проверка завершена</span>
                  <h2 className="mt-3 text-[27px] font-extrabold tracking-[-1px] sm:text-[34px]">Ваш отчёт готов</h2>
                  <p className="mt-1.5 text-[13px] text-[#7a8780]">Демонстрационный результат · {result.date}</p>
                </div>
                <button onClick={resetCheck} className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#dce5dc] bg-white px-4 py-3 text-[12px] font-bold transition hover:bg-[#f4f8f2] sm:self-auto"><RotateCcw size={15} />Новая проверка</button>
              </div>

              <div className="grid gap-5 lg:grid-cols-[.95fr_1.05fr]">
                <div className="rounded-[23px] border border-[#e3eae1] bg-white p-6 shadow-[0_8px_35px_rgba(26,56,39,.04)] sm:p-7">
                  <div className="flex items-center gap-3 border-b border-[#edf1eb] pb-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[#f0f5ed] text-[#36865b]"><FileText size={22} /></span>
                    <div className="min-w-0"><p className="truncate text-[14px] font-extrabold">{result.title}</p><p className="mt-1 text-[10px] text-[#8b978f]">Проверен {result.date.toLowerCase()}</p></div>
                    <CheckCircle2 size={20} className="ml-auto shrink-0 text-[#49a769]" />
                  </div>
                  <div className="flex flex-col items-center gap-6 py-7 sm:flex-row sm:justify-around">
                    <UniquenessRing value={result.uniqueness} />
                    <div className="w-full space-y-3 sm:w-auto sm:min-w-[135px]">
                      {[['Объём текста', `${result.words.toLocaleString('ru-RU')} слов`], ['Символов', result.characters.toLocaleString('ru-RU')], ['Страниц', String(result.pages)], ['Источников', String(result.sources.length)]].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-5 border-b border-[#eff2ed] pb-2.5 text-[12px] last:border-0"><span className="text-[#88948c]">{label}</span><span className="font-extrabold text-[#334b3d]">{value}</span></div>)}
                    </div>
                  </div>
                  <div className="rounded-[13px] bg-[#f1f8eb] p-3.5 text-[11px] leading-relaxed text-[#55704f]"><Info size={14} className="mr-1.5 inline align-[-2px]" />Это локальная демонстрация. Процент сгенерирован в диапазоне 70–80% и не является результатом реального поиска.</div>
                </div>

                <div className="rounded-[23px] border border-[#e3eae1] bg-white p-6 shadow-[0_8px_35px_rgba(26,56,39,.04)] sm:p-7">
                  <div className="flex items-center justify-between"><div><h3 className="text-[17px] font-extrabold">Источники совпадений</h3><p className="mt-1 text-[11px] text-[#8a968e]">Найдено фрагментов: {result.sources.length}</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff5e4] text-[#bc832a]"><SearchCheck size={20} /></span></div>
                  <div className="mt-5 space-y-2.5">
                    {result.sources.map((source, index) => (
                      <a key={`${source.name}-${index}`} href={source.url} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-[13px] border border-[#e8ede5] p-3 transition hover:border-[#bdd8bd] hover:bg-[#fbfdf9]">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f2f5ef] text-[12px] font-extrabold text-[#76847a]">{source.name.slice(0, 1)}</span>
                        <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold text-[#334b3d]">{source.name}</p><p className="mt-0.5 truncate text-[10px] text-[#96a098]">{source.type}</p></div>
                        <span className="rounded-md bg-[#fff2e8] px-2 py-1 text-[10px] font-extrabold text-[#ba7540]">{source.percent}%</span>
                        <ArrowRight size={14} className="text-[#a2ada5] transition group-hover:translate-x-0.5 group-hover:text-[#087f5b]" />
                      </a>
                    ))}
                  </div>
                  <p className="mt-4 text-[10px] leading-relaxed text-[#98a29b]">Ссылки ведут на сайты источников. Совпадения показаны для демонстрации интерфейса отчёта.</p>
                </div>
              </div>

              <div className="mt-5 overflow-hidden rounded-[23px] border border-[#e3eae1] bg-white shadow-[0_8px_35px_rgba(26,56,39,.04)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e9eee7] px-6 py-4 sm:px-7">
                  <div className="flex items-center gap-2.5"><FileSearch size={18} className="text-[#4a8762]" /><h3 className="text-[14px] font-extrabold">Просмотр документа</h3></div>
                  <div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-[#eaf6df] px-2 py-1 text-[9px] font-bold text-[#3a814e]"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#56a962]" />Уникальный текст</span><span className="rounded-md bg-[#fff0df] px-2 py-1 text-[9px] font-bold text-[#aa7133]"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#e1a459]" />Совпадение</span></div>
                </div>
                <div className="max-h-[430px] overflow-y-auto bg-[#fdfefb] px-6 py-7 sm:px-12">
                  <div className="mx-auto max-w-[700px] space-y-5 text-[13px] leading-[1.9] text-[#4e5e54]">
                    {previewParagraphs.map((paragraph, index) => <p key={index}>{index === 1 ? <><mark className="rounded bg-[#ffe7c7] px-1 py-0.5 text-inherit">Цифровые технологии значительно расширяют возможности исследователя.</mark>{paragraph.replace('Цифровые технологии значительно расширяют возможности исследователя.', '')}</> : paragraph}</p>)}
                  </div>
                </div>
                <div className="flex flex-col gap-2 border-t border-[#e9eee7] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <p className="text-[10px] text-[#929d95]">Отчёт содержит только демонстрационные данные</p>
                  <div className="flex gap-2"><button onClick={copyResult} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce5dc] px-4 py-2.5 text-[11px] font-bold transition hover:bg-[#f4f8f2]"><Copy size={14} />Скопировать</button><button onClick={printReport} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173f30] px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#0e3023]"><Download size={14} />Скачать PDF</button></div>
                </div>
              </div>
            </div>
          </section>
        )}

        <section id="how" className="scroll-mt-20 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[650px] text-center">
              <span className="section-eyebrow">Просто и прозрачно</span>
              <h2 className="section-title">От документа до отчёта —<br className="hidden sm:block" /> три простых шага</h2>
              <p className="section-subtitle mx-auto">Никаких сложных настроек и долгого ожидания. Вы получите результат, который легко понять.</p>
            </div>
            <div className="relative mt-12 grid gap-5 md:grid-cols-3">
              <div className="step-line hidden md:block" />
              {[
                { icon: UploadCloud, n: '01', title: 'Загрузите документ', text: 'Выберите файл или вставьте текст. Поддерживаются все популярные форматы до 20 МБ.' },
                { icon: ScanLine, n: '02', title: 'Дождитесь проверки', text: 'Сервис сравнит текст с источниками и выделит возможные совпадения. Это займёт пару минут.' },
                { icon: FileCheck2, n: '03', title: 'Скачайте отчёт', text: 'Посмотрите процент уникальности, перейдите к источникам и сохраните отчёт в PDF.' },
              ].map(({ icon: Icon, n, title, text: description }) => (
                <div key={n} className="relative rounded-[21px] border border-[#e5ebe2] bg-[#fcfdf9] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c6ddc2] hover:shadow-[0_15px_40px_rgba(39,79,50,.07)] sm:p-7">
                  <div className="flex items-center justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#eaf4e2] text-[#32845a]"><Icon size={24} /></span><span className="text-[30px] font-extrabold tracking-[-1px] text-[#dfe8da]">{n}</span></div>
                  <h3 className="mt-5 text-[17px] font-extrabold">{title}</h3><p className="mt-2.5 text-[13px] leading-[1.75] text-[#7c8981]">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-[.92fr_1.08fr] lg:gap-20 lg:px-8">
            <div>
              <span className="section-eyebrow">Больше, чем просто процент</span>
              <h2 className="section-title">Понятный отчёт.<br />Уверенность в результате.</h2>
              <p className="mt-5 max-w-[470px] text-[14px] leading-[1.8] text-[#718077]">Мы показываем не только общий процент, но и конкретные фрагменты, источники и рекомендации. Вы сразу понимаете, что нужно исправить.</p>
              <div className="mt-7 space-y-4">
                {[
                  [SearchCheck, 'Точные источники', 'Ссылки на публикации и фрагменты, которые повлияли на результат.'],
                  [Zap, 'Быстрый и удобный', 'Понятная навигация по документу и переход к каждому совпадению.'],
                  [Download, 'Отчёт для предъявления', 'Сохраните результат в PDF и приложите к своей работе.'],
                ].map(([Icon, title, description]) => {
                  const ItemIcon = Icon as typeof SearchCheck;
                  return <div key={String(title)} className="flex gap-3.5"><span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-[#dce8d7] bg-white text-[#3d8c60]"><ItemIcon size={17} /></span><div><h3 className="text-[13px] font-extrabold">{String(title)}</h3><p className="mt-1 text-[12px] leading-relaxed text-[#859188]">{String(description)}</p></div></div>;
                })}
              </div>
              <a href="#checker" className="button-primary mt-8">Попробовать бесплатно <ArrowRight size={17} /></a>
            </div>

            <div className="relative">
              <div className="absolute -inset-5 rotate-2 rounded-[30px] bg-[#eaf3e4]" />
              <div className="relative overflow-hidden rounded-[24px] border border-[#dfe8da] bg-white shadow-[0_25px_70px_rgba(29,68,47,.11)]">
                <div className="flex items-center justify-between border-b border-[#e9eee6] bg-[#fbfcf9] px-5 py-3.5"><div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#e8aaa0]" /><span className="h-2.5 w-2.5 rounded-full bg-[#ead59d]" /><span className="h-2.5 w-2.5 rounded-full bg-[#b6d6aa]" /></div><span className="text-[9px] font-medium text-[#9aa49c]">Отчёт по проверке документа</span><LockKeyhole size={12} className="text-[#a2ada4]" /></div>
                <div className="grid gap-5 p-5 sm:grid-cols-[160px_1fr] sm:p-6">
                  <div className="flex flex-col items-center justify-center rounded-[16px] bg-[#f5f9f1] p-4"><UniquenessRing value={76} size={140} /><span className="mt-3 rounded-full bg-[#dff0d5] px-3 py-1 text-[9px] font-bold text-[#38794a]">Хороший результат</span></div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2"><FileText size={16} className="text-[#4d8e63]" /><p className="truncate text-[11px] font-extrabold">Дипломная_работа_2026.docx</p></div>
                    <p className="mt-1 text-[9px] text-[#9aa49d]">12 480 символов · 1 642 слова · 7 страниц</p>
                    <div className="mt-4 space-y-2.5">{[88, 100, 72, 92, 100, 82, 64].map((width, index) => <div key={index} className="flex items-center gap-2"><span className="h-2 rounded-full bg-[#e6ede2]" style={{ width: `${width}%` }} /><span className={`h-2 rounded-full ${index === 2 ? 'w-[10%] bg-[#ecc796]' : index === 5 ? 'w-[8%] bg-[#ecc796]' : 'w-[5%] bg-[#b9d8a8]'}`} /></div>)}</div>
                    <div className="mt-5 rounded-[10px] border border-[#f0e4d2] bg-[#fffaf1] p-3"><div className="flex items-center justify-between"><p className="text-[9px] font-bold text-[#9c713c]">Найдено совпадение</p><span className="text-[9px] font-extrabold text-[#b47732]">2,4%</span></div><p className="mt-1.5 text-[9px] leading-relaxed text-[#a38d73]">Источник: CyberLeninka · статья 2023 г.</p></div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#e9eee6] bg-[#fbfcf9] px-5 py-3"><span className="text-[9px] text-[#99a39c]">Последнее обновление: сегодня, 14:32</span><span className="flex items-center gap-1 text-[9px] font-bold text-[#3c8757]"><CheckCircle2 size={11} />Готово</span></div>
              </div>
              <div className="absolute -bottom-5 -right-3 flex items-center gap-3 rounded-[15px] border border-white bg-white px-4 py-3 shadow-[0_12px_35px_rgba(29,68,47,.14)] sm:-right-6"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7f4de] text-[#398654]"><ShieldCheck size={18} /></span><div><p className="text-[10px] font-extrabold">Результат сохранён</p><p className="text-[9px] text-[#97a199]">Отчёт доступен в кабинете</p></div></div>
            </div>
          </div>
        </section>

        <section className="bg-[#123e30] py-8 text-white">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-y-7 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[['90+', 'баз и источников'], ['2 мин', 'средняя проверка'], ['20 МБ', 'максимум размер'], ['24/7', 'доступ к сервису']].map(([value, label]) => <div key={label} className="text-center"><p className="text-[28px] font-extrabold tracking-[-1px] text-[#c9f492] sm:text-[33px]">{value}</p><p className="mt-1 text-[11px] text-white/60">{label}</p></div>)}
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[650px] text-center"><span className="section-eyebrow">Честные тарифы</span><h2 className="section-title">Выберите свой формат</h2><p className="section-subtitle mx-auto">Без подписки и скрытых списаний. Платите только за проверки, которые вам нужны.</p></div>
            <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
              {[
                { icon: FileSearch, name: 'Разовая проверка', price: '99', unit: '₽ / документ', description: 'Для одной курсовой, статьи или диплома', features: ['1 проверка документа', 'До 100 страниц', 'Подробный отчёт PDF', 'Список источников'], button: 'Проверить документ', featured: false },
                { icon: GraduationCap, name: 'Пакет Студент', price: '790', unit: '₽ / 10 проверок', description: 'Выгодно для тех, кто учится несколько лет', features: ['10 проверок документов', 'До 100 страниц каждый', 'История всех отчётов', 'Приоритетная проверка', 'Экономия 200 ₽'], button: 'Выбрать пакет', featured: true },
                { icon: Building2, name: 'Для вуза', price: '', unit: 'Индивидуально', description: 'Корпоративное решение для организаций', features: ['Безлимитные проверки', 'Личный менеджер', 'Интеграция с LMS', 'Общая статистика', 'Договор и счета'], button: 'Оставить заявку', featured: false },
              ].map((plan) => {
                const PlanIcon = plan.icon;
                return (
                  <div key={plan.name} className={`relative flex flex-col rounded-[23px] border p-6 sm:p-7 ${plan.featured ? 'border-[#4a9a69] bg-[#f7fbf3] shadow-[0_16px_45px_rgba(39,91,56,.1)] lg:-translate-y-3' : 'border-[#e3eae0] bg-white'}`}>
                    {plan.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#087f5b] px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[.8px] text-white shadow-md">Выбор студентов</span>}
                    <span className={`flex h-11 w-11 items-center justify-center rounded-[13px] ${plan.featured ? 'bg-[#087f5b] text-white' : 'bg-[#eef4e9] text-[#4e8b61]'}`}><PlanIcon size={22} /></span>
                    <h3 className="mt-5 text-[18px] font-extrabold">{plan.name}</h3><p className="mt-1.5 min-h-[40px] text-[12px] leading-relaxed text-[#879289]">{plan.description}</p>
                    <div className="mt-5 flex items-end gap-1.5">{plan.price ? <><span className="text-[38px] font-extrabold leading-none tracking-[-1.7px]">{plan.price}</span><span className="pb-1 text-[11px] font-semibold text-[#829087]">{plan.unit}</span></> : <span className="text-[26px] font-extrabold leading-tight tracking-[-1px]">{plan.unit}</span>}</div>
                    <div className="my-6 h-px bg-[#e5ebe1]" />
                    <ul className="flex-1 space-y-3">{plan.features.map((feature) => <li key={feature} className="flex items-center gap-2.5 text-[12px] text-[#5f6e64]"><span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${plan.featured ? 'bg-[#dcefd1] text-[#3b814d]' : 'bg-[#eef3ea] text-[#6c936f]'}`}><Check size={11} strokeWidth={3} /></span>{feature}</li>)}</ul>
                    <button onClick={() => plan.name === 'Разовая проверка' ? document.getElementById('checker')?.scrollIntoView({ behavior: 'smooth' }) : openPlan(plan.name, plan.price ? `${plan.price} ₽` : 'Индивидуально')} className={`mt-7 flex w-full items-center justify-center gap-2 rounded-[13px] px-4 py-3.5 text-[12px] font-extrabold transition ${plan.featured ? 'button-primary !min-h-0' : 'border border-[#d8e3d5] bg-white hover:bg-[#f5f8f2]'}`}>{plan.button}<ArrowRight size={15} /></button>
                  </div>
                );
              })}
            </div>
            <p className="mt-7 flex items-center justify-center gap-2 text-center text-[11px] text-[#8d9990]"><ShieldCheck size={15} className="text-[#5a9c6d]" />Демонстрационные тарифы · оплата в этой версии не подключена</p>
          </div>
        </section>

        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><span className="section-eyebrow">Отзывы</span><h2 className="section-title">Нам доверяют свою работу</h2></div><div className="flex items-center gap-2 text-[12px] text-[#7e8c82]"><Star size={16} fill="#e7b34c" className="text-[#e7b34c]" /><span className="font-extrabold text-[#3d5144]">4,9 из 5</span> · по отзывам студентов</div></div>
            <div className="mt-9 grid gap-5 md:grid-cols-3">
              {[
                { name: 'Анна К.', role: 'Студентка 3 курса, экономика', text: 'Очень удобно, что сразу видно, откуда взялось совпадение. Переписала пару абзацев и спокойно сдала курсовую.', letter: 'А', color: 'bg-[#f5ddcc] text-[#8d593b]' },
                { name: 'Михаил С.', role: 'Магистрант, информатика', text: 'Проверяю здесь диплом перед каждой сдачей. Отчёт наглядный, источники открываются, всё понятно без инструкции.', letter: 'М', color: 'bg-[#dce8f7] text-[#47688c]' },
                { name: 'Елена В.', role: 'Преподаватель, филология', text: 'Сервис помогает быстро оценить самостоятельность работы. Особенно нравится подсветка фрагментов в тексте.', letter: 'Е', color: 'bg-[#e6ddf4] text-[#725594]' },
              ].map((review) => <article key={review.name} className="flex flex-col rounded-[21px] border border-[#e6ece3] bg-[#fdfefb] p-6"><Quote size={25} className="text-[#bad6ac]" fill="currentColor" /><p className="mt-4 flex-1 text-[13px] leading-[1.8] text-[#617067]">{review.text}</p><div className="mt-6 flex items-center gap-3 border-t border-[#e9eee5] pt-4"><span className={`flex h-10 w-10 items-center justify-center rounded-full text-[12px] font-extrabold ${review.color}`}>{review.letter}</span><div><p className="text-[12px] font-extrabold">{review.name}</p><p className="mt-0.5 text-[10px] text-[#929d95]">{review.role}</p></div><div className="ml-auto flex text-[#e5ad44]">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={10} fill="currentColor" strokeWidth={0} />)}</div></div></article>)}
            </div>
            <p className="mt-4 text-center text-[9px] text-[#a0aaa2]">Отзывы приведены для демонстрации интерфейса</p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1120px] gap-10 px-4 sm:px-6 lg:grid-cols-[.75fr_1.25fr] lg:gap-16 lg:px-8">
            <div><span className="section-eyebrow">Помощь</span><h2 className="section-title">Частые<br />вопросы</h2><p className="mt-4 max-w-[300px] text-[13px] leading-relaxed text-[#7c8981]">Не нашли ответ? Напишите нам — поможем разобраться.</p><a href="mailto:help@antiplagiat.pro" className="mt-6 inline-flex items-center gap-2 text-[13px] font-extrabold text-[#087f5b] hover:underline"><Mail size={16} />help@antiplagiat.pro</a></div>
            <div className="space-y-3">{faqItems.map((item, index) => <div key={item.q} className={`overflow-hidden rounded-[16px] border bg-white transition ${openFaq === index ? 'border-[#c7ddbf] shadow-[0_8px_25px_rgba(39,79,50,.05)]' : 'border-[#e3eae0]'}`}><button onClick={() => setOpenFaq(openFaq === index ? null : index)} className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left"><span className="text-[13px] font-extrabold sm:text-[14px]">{item.q}</span><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${openFaq === index ? 'rotate-180 bg-[#e5f2dc] text-[#087f5b]' : 'bg-[#f1f5ef] text-[#839087]'}`}><ChevronDown size={15} /></span></button>{openFaq === index && <div className="faq-enter px-5 pb-5 text-[12px] leading-[1.8] text-[#7b8880]">{item.a}</div>}</div>)}</div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <div className="cta-panel relative mx-auto max-w-[1240px] overflow-hidden rounded-[28px] bg-[#173f30] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div className="cta-grid absolute inset-0 opacity-30" /><div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#62aa6d]/20 blur-3xl" /><div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-[#a3d774]/10 blur-3xl" />
            <div className="relative mx-auto max-w-[650px]"><span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[18px] border border-white/15 bg-white/10 text-[#c9f492]"><ShieldCheck size={29} /></span><h2 className="text-[29px] font-extrabold leading-[1.2] tracking-[-1.2px] sm:text-[39px]">Ваша работа заслуживает<br className="hidden sm:block" /> быть замеченной</h2><p className="mx-auto mt-4 max-w-[480px] text-[13px] leading-relaxed text-white/60 sm:text-[14px]">Проверьте уникальность прямо сейчас — первый отчёт бесплатно и без регистрации.</p><a href="#checker" className="mt-7 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[13px] bg-[#c9f492] px-6 text-[13px] font-extrabold text-[#173f30] transition hover:-translate-y-0.5 hover:bg-[#d7ffa9]">Начать проверку <ArrowRight size={17} /></a><p className="mt-4 text-[10px] text-white/40">Без карты · Без подписки · Конфиденциально</p></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e4ebe1] bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_.7fr_.7fr_1fr]">
            <div><Logo /><p className="mt-4 max-w-[290px] text-[12px] leading-[1.8] text-[#87938b]">Современный сервис проверки уникальности текстов для студентов, преподавателей и авторов.</p><div className="mt-5 flex items-center gap-2 text-[10px] font-medium text-[#839087]"><LockKeyhole size={13} className="text-[#5e9c6f]" />Ваши документы под защитой</div></div>
            <div><h3 className="footer-title">Сервис</h3><div className="footer-links"><a href="#checker">Проверка текста</a><a href="#how">Как это работает</a><a href="#pricing">Тарифы</a><a href="#report">Мой отчёт</a></div></div>
            <div><h3 className="footer-title">Помощь</h3><div className="footer-links"><a href="#faq">Вопросы и ответы</a><button onClick={() => setInfoModal({ title: 'Инструкция по проверке', content: '1. Загрузите документ формата PDF, DOC, DOCX, TXT или RTF либо вставьте текст в соответствующую вкладку.\n\n2. Подтвердите согласие с условиями и нажмите «Проверить уникальность».\n\n3. Дождитесь завершения демонстрационной проверки.\n\n4. Изучите отчёт, источники и выделенные фрагменты.\n\n5. Сохраните результат через кнопку «Скачать PDF», выбрав «Сохранить как PDF» в окне печати.' })}>Как проверить текст</button><a href="mailto:help@antiplagiat.pro">Связаться с нами</a><button onClick={() => setInfoModal({ title: 'Форматы файлов', content: 'Сервис принимает PDF, DOC, DOCX, TXT и RTF. Максимальный размер одного файла — 20 МБ.\n\nТекстовые файлы (.txt и .rtf) читаются локально. Для PDF, DOC и DOCX демонстрационная версия использует название документа и пример текста, поскольку не отправляет файлы на сервер.' })}>Форматы файлов</button></div></div>
            <div><h3 className="footer-title">Мы на связи</h3><a href="mailto:help@antiplagiat.pro" className="text-[13px] font-bold text-[#345342] hover:text-[#087f5b]">help@antiplagiat.pro</a><p className="mt-2 text-[11px] leading-relaxed text-[#929d95]">Поддержка ежедневно<br />с 9:00 до 21:00 по Москве</p><button onClick={() => openAuth('register')} className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#087f5b] hover:underline">Создать аккаунт <ArrowRight size={13} /></button></div>
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t border-[#e9eee6] pt-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-[10px] text-[#98a29b]">© {new Date().getFullYear()} Антиплагиат.ПРО. Демонстрационная версия.</p><div className="flex flex-wrap gap-5 text-[10px] text-[#87938b]"><button onClick={() => setInfoModal({ title: 'Политика конфиденциальности', content: 'Мы уважаем вашу конфиденциальность. Эта демонстрационная версия не передаёт загруженные файлы и тексты на сервер. Все вычисления выполняются локально в браузере.\n\nАккаунт и история проверок хранятся в localStorage вашего устройства. Мы не используем рекламные трекеры и не передаём данные третьим лицам.\n\nВы можете удалить все данные, очистив историю сайта в настройках браузера.' })} className="hover:text-[#087f5b]">Конфиденциальность</button><button onClick={() => setInfoModal({ title: 'Условия использования', content: 'Сайт является демонстрацией интерфейса сервиса проверки уникальности. Результаты генерируются локально в диапазоне 70–80% и не являются результатом реального сравнения с базами источников.\n\nНе используйте демонстрационный отчёт как официальное подтверждение для учебного заведения или публикации.\n\nЗагружая файлы, вы подтверждаете, что обладаете правами на их использование.' })} className="hover:text-[#087f5b]">Условия использования</button><button onClick={() => setInfoModal({ title: 'Реквизиты', content: 'Демонстрационный проект «Антиплагиат.ПРО».\n\nЭто статическая версия сайта. Оплата, договоры и реквизиты организаций не подключены. Формы тарифов сохраняют заявку только в вашем браузере.\n\nДля вопросов: help@antiplagiat.pro' })} className="hover:text-[#087f5b]">Реквизиты</button></div></div>
        </div>
      </footer>

      <Modal open={authOpen} onClose={() => setAuthOpen(false)} className="max-w-[440px]">
        {user ? (
          <div>
            <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#eaf5e3] text-[20px] font-extrabold text-[#087f5b]">{user.name.slice(0, 1).toUpperCase()}</span>
            <h2 className="mt-5 text-[24px] font-extrabold tracking-[-.8px]">Личный кабинет</h2><p className="mt-1.5 text-[12px] text-[#87938b]">{user.email}</p>
            <div className="mt-6 rounded-[16px] bg-[#f5f9f1] p-4"><div className="flex items-center gap-2 text-[12px] font-extrabold"><History size={16} className="text-[#4f8e63]" />История проверок</div>{history.length ? <div className="mt-3 space-y-2.5">{history.map((record) => <div key={record.id} className="flex items-center gap-2 rounded-lg bg-white p-2.5"><FileText size={14} className="shrink-0 text-[#89978e]" /><p className="min-w-0 flex-1 truncate text-[10px] font-semibold">{record.title}</p><span className="text-[10px] font-extrabold text-[#087f5b]">{record.uniqueness}%</span></div>)}</div> : <p className="mt-3 text-[11px] leading-relaxed text-[#8b978f]">Здесь появятся ваши проверки. Загрузите первый документ в главной форме.</p>}</div>
            <div className="mt-5 flex gap-2">{history.length > 0 && <button onClick={() => { setHistory([]); localStorage.removeItem('ap_history'); setToast('История проверок очищена.'); }} className="flex-1 rounded-xl border border-[#e0e7dc] px-4 py-3 text-[11px] font-bold hover:bg-[#f6f9f3]">Очистить историю</button>}<button onClick={logout} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#173f30] px-4 py-3 text-[11px] font-bold text-white"><LogOut size={14} />Выйти</button></div>
          </div>
        ) : (
          <div>
            <Logo compact /><h2 className="mt-5 text-[25px] font-extrabold tracking-[-.8px]">{authMode === 'login' ? 'С возвращением!' : 'Создайте аккаунт'}</h2><p className="mt-1.5 text-[12px] leading-relaxed text-[#87938b]">{authMode === 'login' ? 'Войдите, чтобы сохранять отчёты и возвращаться к проверкам.' : 'Сохраняйте историю проверок и управляйте документами в одном месте.'}</p>
            <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#f1f5ef] p-1.5"><button onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`rounded-lg py-2.5 text-[12px] font-bold transition ${authMode === 'login' ? 'bg-white text-[#176349] shadow-sm' : 'text-[#87938b]'}`}>Вход</button><button onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`rounded-lg py-2.5 text-[12px] font-bold transition ${authMode === 'register' ? 'bg-white text-[#176349] shadow-sm' : 'text-[#87938b]'}`}>Регистрация</button></div>
            <form onSubmit={submitAuth} className="mt-5 space-y-4">
              {authMode === 'register' && <label className="form-label">Ваше имя<input name="name" placeholder="Анна Смирнова" className="form-input" autoComplete="name" /></label>}
              <label className="form-label">Email<input name="email" type="email" placeholder="you@example.ru" className="form-input" autoComplete="email" /></label>
              <label className="form-label">Пароль<div className="relative"><input name="password" type={showPassword ? 'text' : 'password'} placeholder="Не менее 6 символов" className="form-input pr-11" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b978f]" aria-label="Показать пароль">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
              {authError && <p className="flex items-center gap-2 text-[11px] text-[#b64e38]"><AlertCircle size={14} />{authError}</p>}
              <button className="button-primary w-full !min-h-[48px]">{authMode === 'login' ? 'Войти в аккаунт' : 'Зарегистрироваться'}<ArrowRight size={16} /></button>
            </form>
            <p className="mt-4 text-center text-[10px] leading-relaxed text-[#99a39c]">Демо-режим: данные сохраняются только в вашем браузере.<br />Пароль не отправляется на сервер.</p>
          </div>
        )}
      </Modal>

      <Modal open={planOpen} onClose={() => setPlanOpen(false)} className="max-w-[450px]">
        {planSuccess ? <div className="py-4 text-center"><span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e5f4db] text-[#3b8b52]"><CheckCircle2 size={31} /></span><h2 className="mt-5 text-[25px] font-extrabold tracking-[-.8px]">Заявка сохранена</h2><p className="mx-auto mt-3 max-w-[310px] text-[12px] leading-[1.8] text-[#7d8a82]">Тариф «{selectedPlan.name}» добавлен в список ваших заявок на этом устройстве. В реальном сервисе с вами связался бы менеджер.</p><button onClick={() => setPlanOpen(false)} className="button-primary mt-6 w-full">Отлично</button></div> : <div><span className="flex h-13 w-13 items-center justify-center rounded-[16px] bg-[#eaf5e3] text-[#087f5b]"><Sparkles size={24} /></span><h2 className="mt-5 text-[24px] font-extrabold tracking-[-.8px]">{selectedPlan.name}</h2><p className="mt-2 text-[13px] text-[#7f8c83]">Стоимость: <span className="font-extrabold text-[#234b36]">{selectedPlan.price}</span></p><form onSubmit={submitPlan} className="mt-6 space-y-4"><label className="form-label">Ваше имя<input name="name" required placeholder="Как к вам обращаться" className="form-input" defaultValue={user?.name || ''} /></label><label className="form-label">Email<input name="email" required type="email" placeholder="you@example.ru" className="form-input" defaultValue={user?.email || ''} /></label><button className="button-primary w-full">Оставить заявку <ArrowRight size={16} /></button><p className="text-center text-[10px] leading-relaxed text-[#99a39c]">Демо-форма: заявка сохранится локально.<br />Оплата не списывается.</p></form></div>}
      </Modal>

      <Modal open={!!infoModal} onClose={() => setInfoModal(null)} className="max-w-[520px]">
        <span className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#eaf5e3] text-[#087f5b]"><Info size={23} /></span><h2 className="mt-5 pr-6 text-[22px] font-extrabold tracking-[-.7px]">{infoModal?.title}</h2><p className="mt-4 whitespace-pre-line text-[12px] leading-[1.9] text-[#748279]">{infoModal?.content}</p><button onClick={() => setInfoModal(null)} className="button-primary mt-6 w-full !min-h-[46px]">Понятно</button>
      </Modal>

      {toast && <div className="toast-enter fixed bottom-5 left-1/2 z-[120] flex w-[calc(100%-32px)] max-w-[430px] -translate-x-1/2 items-center gap-3 rounded-[14px] border border-white/10 bg-[#173f30] px-4 py-3.5 text-white shadow-[0_15px_45px_rgba(12,35,24,.3)]"><CheckCircle2 size={19} className="shrink-0 text-[#b9f27c]" /><p className="text-[12px] font-medium leading-relaxed">{toast}</p><button onClick={() => setToast('')} className="ml-auto text-white/50 hover:text-white" aria-label="Закрыть уведомление"><X size={15} /></button></div>}
    </div>
  );
}

export default App;
