import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Languages, 
  ArrowLeftRight, 
  Copy, 
  X, 
  Mic, 
  Volume2, 
  History, 
  Moon, 
  Sun,
  Loader2,
  Trash2,
  Check,
  Search,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import debounce from 'lodash.debounce';
import './App.css';

const API_URL = 'http://localhost:5000/api';

const CURATED_LANGUAGES = [
  { name: 'Auto-detect', code: 'auto' },
  { name: 'English', code: 'en' },
  { name: 'Kannada', code: 'kn' },
  { name: 'Hindi', code: 'hi' },
  { name: 'Telugu', code: 'te' },
  { name: 'Tamil', code: 'ta' },
  { name: 'Malayalam', code: 'ml' },
  { name: 'Marathi', code: 'mr' },
  { name: 'Bengali', code: 'bn' },
  { name: 'Spanish', code: 'es' },
  { name: 'French', code: 'fr' },
  { name: 'German', code: 'de' },
  { name: 'Chinese', code: 'zh-cn' },
  { name: 'Japanese', code: 'ja' },
];

const LanguageModal = ({ isOpen, onClose, onSelect, currentLang, title }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredLangs = CURATED_LANGUAGES.filter(
    (lang) => 
      lang.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (title === 'To' ? lang.code !== 'auto' : true)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="backdrop"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            className="modal glass"
          >
            <div className="modal-header">
              <h3>Select {title} Language</h3>
              <button onClick={onClose} className="btn-icon">
                <X size={20} />
              </button>
            </div>
            <div className="search-bar">
              <Search size={18} className="search-icon" />
              <input 
                type="text" placeholder="Search languages..." 
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
            </div>
            <div className="lang-grid">
              {filteredLangs.map((lang) => (
                <button 
                  key={lang.code} 
                  onClick={() => { onSelect(lang.code); onClose(); }}
                  className={`lang-option ${currentLang === lang.code ? 'selected' : ''}`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const App = () => {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('kn');
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [sttActive, setSttActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [modalType, setModalType] = useState(null); // 'from' or 'to' or null

  // Initialize
  useEffect(() => {
    const savedHistory = localStorage.getItem('translation_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  // Theme Toggle
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme ? 'dark' : 'light');
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  // Translation Logic
  const performTranslation = async (text, from, to) => {
    if (!text.trim()) {
      setTranslatedText('');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, from, to }),
      });
      const data = await response.json();
      if (data.translatedText) {
        setTranslatedText(data.translatedText);
        // Don't add 'auto' to history, add the detected language if possible
        // But for now, we'll just store things as they are
        addToHistory(text, data.translatedText, from, to);
      }
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedTranslate = useCallback(
    debounce((text, from, to) => performTranslation(text, from, to), 1000),
    []
  );

  useEffect(() => {
    if (sourceText) {
      debouncedTranslate(sourceText, sourceLang, targetLang);
    } else {
      setTranslatedText('');
    }
  }, [sourceText, sourceLang, targetLang, debouncedTranslate]);

  const addToHistory = (original, translated, from, to) => {
    const newItem = {
      id: Date.now(),
      original,
      translated,
      from,
      to,
      timestamp: new Date().toLocaleTimeString()
    };
    const newHistory = [newItem, ...history.slice(0, 19)]; // Keep last 20
    setHistory(newHistory);
    localStorage.setItem('translation_history', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('translation_history');
  };

  const swapLanguages = () => {
    if (sourceLang === 'auto') return; // Cannot swap with auto-detect
    const tempLang = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(tempLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearInput = () => {
    setSourceText('');
    setTranslatedText('');
  };

  // Speech to Text (STT)
  const startSTT = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'auto' ? 'en-US' : sourceLang; 
    recognition.onstart = () => setSttActive(true);
    recognition.onend = () => setSttActive(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSourceText(transcript);
    };
    recognition.start();
  };

  // Text to Speech (TTS)
  const speak = (text, lang) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  };

  const getLangName = (code) => CURATED_LANGUAGES.find(l => l.code === code)?.name || code;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header glass">
        <div className="logo-section">
          <Languages className="icon-primary" />
          <h1>ಕನ್ನಡ ⇄ English</h1>
        </div>
        <div className="header-actions">
          <button onClick={() => setShowHistory(!showHistory)} className="btn-icon">
            <History size={20} />
          </button>
          <button onClick={toggleTheme} className="btn-icon">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="main-content">
        {/* Language Controls */}
        <div className="language-bar glass">
          <button onClick={() => setModalType('from')} className="lang-picker">
            {getLangName(sourceLang)} <ChevronDown size={16} />
          </button>
          
          <button onClick={swapLanguages} className={`swap-btn ${sourceLang === 'auto' ? 'disabled' : ''}`}>
            <ArrowLeftRight size={20} />
          </button>

          <button onClick={() => setModalType('to')} className="lang-picker">
            {getLangName(targetLang)} <ChevronDown size={16} />
          </button>
        </div>

        {/* Translation Panels */}
        <div className="panels">
          <div className={`panel source-panel glass ${sttActive ? 'active-stt' : ''}`}>
            <textarea
              placeholder="Type or paste here..."
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              className={sourceLang === 'kn' ? 'kannada-text' : ''}
            />
            <div className="panel-footer">
              <div className="action-group">
                <button onClick={startSTT} className={`btn-icon ${sttActive ? 'pulse' : ''}`}>
                  <Mic size={18} />
                </button>
                <button onClick={() => speak(sourceText, sourceLang)} className="btn-icon">
                  <Volume2 size={18} />
                </button>
              </div>
              <div className="action-group">
                <span className="char-count">{sourceText.length} / 5000</span>
                <button onClick={clearInput} className="btn-icon">
                  <X size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className="panel target-panel glass">
            {isLoading && (
              <div className="loading-overlay">
                <Loader2 className="spin" size={32} />
              </div>
            )}
            <textarea
              readOnly
              placeholder="Translation will appear here..."
              value={translatedText}
              className={targetLang === 'kn' ? 'kannada-text' : ''}
            />
            <div className="panel-footer">
              <div className="action-group">
                <button onClick={() => speak(translatedText, targetLang)} className="btn-icon">
                  <Volume2 size={18} />
                </button>
                <button onClick={() => copyToClipboard(translatedText)} className="btn-icon">
                  {copied ? <Check size={18} className="text-success" /> : <Copy size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="backdrop"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="history-sidebar glass"
            >
              <div className="sidebar-header">
                <h2>History</h2>
                <div className="sidebar-actions">
                  <button onClick={clearHistory} className="btn-icon text-danger">
                    <Trash2 size={18} />
                  </button>
                  <button onClick={() => setShowHistory(false)} className="btn-icon">
                    <X size={20} />
                  </button>
                </div>
              </div>
              <div className="history-list">
                {history.length === 0 ? (
                  <p className="empty-msg">No history yet</p>
                ) : (
                  history.map((item) => (
                    <div 
                      key={item.id} 
                      className="history-item"
                      onClick={() => {
                        setSourceText(item.original);
                        setSourceLang(item.from);
                        setTargetLang(item.to);
                        setShowHistory(false);
                      }}
                    >
                      <div className="history-meta">
                        <span>{getLangName(item.from)} → {getLangName(item.to)}</span>
                        <span>{item.timestamp}</span>
                      </div>
                      <p className="history-orig">{item.original}</p>
                      <p className="history-trans">{item.translated}</p>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Language Modals */}
      <LanguageModal 
        isOpen={modalType === 'from'} 
        onClose={() => setModalType(null)} 
        onSelect={setSourceLang}
        currentLang={sourceLang}
        title="From"
      />
      <LanguageModal 
        isOpen={modalType === 'to'} 
        onClose={() => setModalType(null)} 
        onSelect={setTargetLang}
        currentLang={targetLang}
        title="To"
      />
    </div>
  );
};

export default App;

