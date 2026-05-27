import { useState, useEffect, useCallback, useRef } from 'react';
import { Lock, Unlock, Copy, Activity, RefreshCw, Check, Hash, Type, Trash2 } from 'lucide-react';
import { GridBackground } from './components/ui/grid-background';
import { motion } from 'framer-motion';
import DOMPurify from 'dompurify';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;700&display=swap');

  .caesar-app {
    font-family: 'Inter', sans-serif;
    color: #ffffff;
    min-height: 100vh;
    padding: 2rem 1rem;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.4); }

  .caesar-container {
    width: 100%;
    max-width: 1200px;
    display: flex;
    flex-direction: column;
    gap: 2rem;
    position: relative;
    z-index: 10;
  }

  .glass-panel {
    background: rgba(10, 10, 15, 0.15);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.05);
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 8px 32px 0 rgba(0, 0, 0, 0.5);
    border-radius: 16px;
    padding: 1.5rem;
    overflow: hidden;
    position: relative;
  }
  
  .glass-panel::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  }

  .caesar-header {
    text-align: center;
    padding: 2rem 0;
  }
  .caesar-header h1 {
    font-family: 'Space Grotesk', sans-serif;
    margin: 0 0 0.5rem 0;
    font-size: 3.5rem;
    font-weight: 700;
    letter-spacing: -1px;
    background: linear-gradient(to right, #c7d2fe, #e879f9, #c7d2fe);
    background-size: 200% auto;
    animation: shine 4s linear infinite;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 30px rgba(232, 121, 249, 0.2);
  }
  @keyframes shine {
    to { background-position: 200% center; }
  }
  .caesar-header p {
    color: rgba(255,255,255,0.6);
    margin: 0;
    font-size: 1.1rem;
    font-weight: 300;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  .caesar-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
  @media (max-width: 768px) {
    .caesar-grid { grid-template-columns: 1fr; }
  }

  .panel-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.1rem;
    font-weight: 600;
    color: #ffffff;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    padding-bottom: 1rem;
    margin-bottom: 1.5rem;
    font-family: 'Space Grotesk', sans-serif;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  textarea {
    width: 100%;
    background-color: rgba(0,0,0,0.2);
    border: 1px solid rgba(255,255,255,0.1);
    color: #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.95rem;
    line-height: 1.5;
    padding: 1.2rem;
    border-radius: 12px;
    resize: vertical;
    min-height: 180px;
    box-sizing: border-box;
    transition: all 0.3s ease;
  }
  textarea:focus {
    outline: none;
    border-color: rgba(99,102,241,0.5);
    box-shadow: 0 0 20px rgba(99,102,241,0.15);
    background-color: rgba(0,0,0,0.4);
  }

  .slider-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 1.5rem;
  }
  .slider-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .shift-value {
    color: #ffffff;
    font-size: 2rem;
    font-weight: 700;
    font-family: 'Space Grotesk', sans-serif;
    text-shadow: 0 0 20px rgba(255,255,255,0.5);
  }
  input[type="range"] {
    -webkit-appearance: none;
    width: 100%;
    height: 6px;
    border-radius: 6px;
    background: rgba(255,255,255,0.1);
    outline: none;
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #ffffff;
    cursor: pointer;
    box-shadow: 0 0 15px rgba(255,255,255,0.8);
    border: 2px solid rgba(0,0,0,0.5);
    transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  input[type="range"]::-webkit-slider-thumb:hover {
    transform: scale(1.3);
  }

  .action-buttons {
    display: flex;
    gap: 1rem;
    margin-top: 1.5rem;
  }
  .btn-primary, .btn-secondary {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1rem 1.5rem;
    border: none;
    border-radius: 12px;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 600;
    font-size: 1rem;
    letter-spacing: 1px;
    cursor: pointer;
    text-transform: uppercase;
    position: relative;
    overflow: hidden;
    transition: all 0.3s ease;
  }
  
  .btn-primary {
    background: rgba(99,102,241,0.15);
    color: #ffffff;
    border: 1px solid rgba(99,102,241,0.4);
    box-shadow: 0 0 20px rgba(99,102,241,0.2);
    backdrop-filter: blur(10px);
  }
  .btn-primary::before {
    content: '';
    position: absolute;
    top: 0; left: -100%; width: 100%; height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transition: left 0.5s ease;
  }
  .btn-primary:hover::before {
    left: 100%;
  }
  .btn-primary:hover {
    background: rgba(99,102,241,0.25);
    box-shadow: 0 0 30px rgba(99,102,241,0.4);
    border-color: rgba(99,102,241,0.6);
  }

  .btn-secondary {
    background: rgba(168,85,247,0.1);
    color: #ffffff;
    border: 1px solid rgba(168,85,247,0.3);
  }
  .btn-secondary:hover {
    background: rgba(168,85,247,0.15);
    box-shadow: 0 0 20px rgba(168,85,247,0.3);
    border-color: rgba(168,85,247,0.5);
  }

  .icon-btn {
    padding: 0.6rem;
    background-color: rgba(255,255,255,0.05);
    color: #ffffff;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
  }
  .icon-btn:hover {
    background-color: rgba(255,255,255,0.1);
    box-shadow: 0 0 15px rgba(255,255,255,0.2);
  }

  .stats-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 2rem;
    padding: 1.5rem 2rem;
    justify-content: space-between;
  }
  .stat-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: rgba(255,255,255,0.6);
    font-size: 0.95rem;
    font-weight: 500;
  }
  .stat-value {
    color: #ffffff;
    font-weight: 700;
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.1rem;
  }

  .tabs-header {
    display: flex;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    background: rgba(0,0,0,0.2);
    border-radius: 16px 16px 0 0;
  }
  .tab-btn {
    flex: 1;
    padding: 1.2rem;
    background: transparent;
    border: none;
    color: rgba(255,255,255,0.5);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
    cursor: pointer;
    position: relative;
    transition: color 0.3s ease;
  }
  .tab-btn.active {
    color: #ffffff;
  }
  .tab-indicator {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 2px;
    background: #ffffff;
    box-shadow: 0 -2px 10px rgba(255,255,255,0.5);
  }
  .tab-content {
    padding: 2rem;
    min-height: 400px;
    position: relative;
  }

  .brute-force-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0 0.5rem;
  }
  .brute-force-table th {
    color: rgba(255,255,255,0.5);
    font-weight: 600;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 0.5rem 1rem;
    text-align: left;
    position: sticky;
    top: 0;
    background: rgba(10,10,15,0.9);
    z-index: 2;
    backdrop-filter: blur(10px);
  }
  .brute-force-table td {
    padding: 1rem;
    background: rgba(255,255,255,0.03);
    border-top: 1px solid rgba(255,255,255,0.05);
    border-bottom: 1px solid rgba(255,255,255,0.05);
    transition: background 0.2s ease;
  }
  .brute-force-table tr:hover td {
    background: rgba(255,255,255,0.08);
  }
  .brute-force-table tr td:first-child {
    border-left: 1px solid rgba(255,255,255,0.05);
    border-top-left-radius: 8px;
    border-bottom-left-radius: 8px;
  }
  .brute-force-table tr td:last-child {
    border-right: 1px solid rgba(255,255,255,0.05);
    border-top-right-radius: 8px;
    border-bottom-right-radius: 8px;
  }
  .shift-col {
    color: #ffffff;
    font-weight: 700;
    width: 100px;
    font-family: 'Space Grotesk', sans-serif;
  }
  .text-col {
    font-family: 'JetBrains Mono', monospace;
    color: rgba(255,255,255,0.8);
    font-size: 0.9rem;
  }
  .action-col {
    width: 120px;
    text-align: right;
  }
  .use-btn {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
    font-weight: 600;
    font-family: 'Space Grotesk', sans-serif;
    text-transform: uppercase;
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: #ffffff;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .use-btn:hover {
    background: rgba(255,255,255,1);
    color: #000000;
    box-shadow: 0 0 15px rgba(255,255,255,0.5);
  }

  .history-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .history-item {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
    padding: 1.5rem;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px;
    transition: all 0.3s ease;
  }
  .history-item:hover {
    background: rgba(255,255,255,0.05);
    border-color: rgba(255,255,255,0.2);
  }
  .history-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.85rem;
    color: rgba(255,255,255,0.5);
  }
  .history-type {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #ffffff;
    font-weight: 700;
    font-family: 'Space Grotesk', sans-serif;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .history-body {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.9rem;
  }
  .history-text {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    background: rgba(0,0,0,0.3);
    padding: 0.8rem;
    border-radius: 8px;
    font-family: 'JetBrains Mono', monospace;
    border: 1px solid rgba(255,255,255,0.05);
  }
  .history-arrow {
    color: rgba(255,255,255,0.3);
  }

  .freq-chart-container {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
  }
  .chart-title {
    font-size: 1rem;
    color: rgba(255,255,255,0.6);
    text-transform: uppercase;
    letter-spacing: 2px;
    font-weight: 600;
    margin-bottom: 1.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }
  .bars-container {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 200px;
    padding-bottom: 2rem;
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .bar-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    height: 100%;
    position: relative;
  }
  .bar {
    width: 100%;
    background: linear-gradient(180deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.2) 100%);
    border-radius: 4px 4px 0 0;
    min-height: 2px;
    box-shadow: 0 -4px 10px rgba(255,255,255,0.2);
    transition: height 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .bar.standard {
    background: rgba(255,255,255,0.15);
    box-shadow: none;
  }
  .bar-label {
    position: absolute;
    bottom: -1.8rem;
    font-size: 0.8rem;
    color: rgba(255,255,255,0.6);
    font-family: 'Space Grotesk', sans-serif;
  }
  .bar-value-tooltip {
    position: absolute;
    top: -3rem;
    background: rgba(0,0,0,0.8);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.2);
    padding: 0.5rem 0.8rem;
    border-radius: 6px;
    font-size: 0.8rem;
    color: #ffffff;
    opacity: 0;
    transition: opacity 0.2s, transform 0.2s;
    transform: translateY(10px);
    pointer-events: none;
    white-space: nowrap;
    z-index: 20;
    box-shadow: 0 10px 20px rgba(0,0,0,0.5);
    font-family: 'JetBrains Mono', monospace;
  }
  .bar-wrapper:hover .bar-value-tooltip {
    opacity: 1;
    transform: translateY(0);
  }

  .caesar-footer {
    text-align: center;
    color: rgba(255,255,255,0.4);
    font-size: 0.85rem;
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid rgba(255,255,255,0.1);
    line-height: 1.6;
  }
`;

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 15 } }
};

export default function CaesarCipherApp() {
  const [input, setInput] = useState("Veni, vidi, vici. The quick brown fox jumps over the lazy dog.");
  const [shift, setShift] = useState(3);
  const [output, setOutput] = useState("");
  const [displayedOutput, setDisplayedOutput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState(false);

  const typingTimeoutRef = useRef(null);

  const processCipher = useCallback((text, shiftAmount, decrypt = false) => {
    let result = "";
    const effectiveShift = decrypt ? (26 - (shiftAmount % 26)) : (shiftAmount % 26);
    
    for (let i = 0; i < text.length; i++) {
      let c = text[i];
      if (c.match(/[a-z]/i)) {
        let code = text.charCodeAt(i);
        let isUpper = (code >= 65 && code <= 90);
        let base = isUpper ? 65 : 97;
        result += String.fromCharCode(((code - base + effectiveShift) % 26) + base);
      } else {
        result += c;
      }
    }
    return result;
  }, []);

  const animateText = (text) => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    setDisplayedOutput("");
    setIsTyping(true);
    let i = 0;
    const chunkSize = Math.max(1, Math.floor(text.length / 50)); 
    
    const typeNextChunk = () => {
      if (i < text.length) {
        setDisplayedOutput(text.substring(0, i + chunkSize));
        i += chunkSize;
        typingTimeoutRef.current = setTimeout(typeNextChunk, 20);
      } else {
        setDisplayedOutput(text); 
        setIsTyping(false);
      }
    };
    
    typeNextChunk();
  };

  const handleAction = (decrypt = false) => {
    if (typeof input !== 'string') return;
    const cleanInput = DOMPurify.sanitize(input.substring(0, 5000));
    
    const res = processCipher(cleanInput, shift, decrypt);
    setOutput(res);
    animateText(res);
  };

  const handleClear = () => {
    setInput("");
    setOutput("");
    setDisplayedOutput("");
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  useEffect(() => {
    const timer = setTimeout(() => handleAction(false), 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const charCount = input.length;
  const wordCount = input.split(/\s+/).filter(w => w.length > 0).length;
  const uniqueChars = new Set(input.replace(/[^a-zA-Z]/g, '').toLowerCase()).size;

  return (
    <>
      <style>{styles}</style>
      <GridBackground>
        <div className="caesar-app">
          <motion.div 
            className="caesar-container"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            
            <motion.header className="caesar-header" variants={itemVariants}>
              <h1>Caesar Cipher</h1>
              <p>Advanced cryptographic engine & cryptanalysis toolkit</p>
            </motion.header>

            <motion.div className="glass-panel stats-bar" variants={itemVariants}>
              <div className="stat-item">
                <Type size={18} />
                <span>Characters: <span className="stat-value">{charCount}</span></span>
              </div>
              <div className="stat-item">
                <Hash size={18} />
                <span>Words: <span className="stat-value">{wordCount}</span></span>
              </div>
              <div className="stat-item">
                <Activity size={18} />
                <span>Unique Letters: <span className="stat-value">{uniqueChars}</span></span>
              </div>
              <div className="stat-item" style={{ marginLeft: 'auto' }}>
                <RefreshCw size={18} />
                <span>Current Shift: <span className="stat-value">{shift}</span></span>
              </div>
            </motion.div>

            <div className="caesar-grid">
              <motion.div className="glass-panel" variants={itemVariants}>
                <div className="panel-header">
                  <Unlock size={20} /> Input Data
                </div>
                
                <textarea 
                  value={input}
                  onChange={(e) => setInput(e.target.value.substring(0, 5000))}
                  placeholder="Enter plaintext or ciphertext here... (Max 5000 chars)"
                />
                
                <div className="slider-container">
                  <div className="slider-header">
                    <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Shift Pattern</span>
                    <motion.span 
                      key={shift}
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="shift-value"
                    >
                      {shift}
                    </motion.span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="25" 
                    value={shift} 
                    onChange={(e) => setShift(parseInt(e.target.value))}
                  />
                </div>

                <div className="action-buttons">
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    className="btn-primary" 
                    onClick={() => handleAction(false)}
                  >
                    <Lock size={18} /> Encrypt
                  </motion.button>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    className="btn-secondary" 
                    onClick={() => handleAction(true)}
                  >
                    <Unlock size={18} /> Decrypt
                  </motion.button>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    className="icon-btn" 
                    style={{ padding: '0 1.5rem', background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#ef4444' }}
                    onClick={handleClear}
                    title="Zeroize Data"
                  >
                    <Trash2 size={18} />
                  </motion.button>
                </div>
              </motion.div>

              <motion.div className="glass-panel" variants={itemVariants}>
                <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: 'none', paddingBottom: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Lock size={20} /> Output Buffer
                    {isTyping && (
                      <motion.span 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', fontWeight: 'normal', fontStyle: 'italic', marginLeft: '1rem' }}
                      >
                        Decoding...
                      </motion.span>
                    )}
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="icon-btn" 
                    onClick={handleCopy} 
                    title="Copy to clipboard"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                  </motion.button>
                </div>
                
                <textarea 
                  readOnly
                  value={displayedOutput}
                  placeholder="Result will appear here..."
                  style={{ 
                    marginTop: '1rem',
                    backgroundColor: 'rgba(0,0,0,0.4)', 
                    borderStyle: 'dashed',
                    color: isTyping ? 'rgba(255,255,255,0.5)' : '#ffffff',
                    cursor: 'text',
                    textShadow: isTyping ? 'none' : '0 0 10px rgba(255,255,255,0.3)'
                  }}
                />
              </motion.div>
            </div>


            
            <motion.footer className="caesar-footer" variants={itemVariants}>
              <p>The Caesar cipher is one of the simplest and most widely known encryption techniques. It is a type of substitution cipher in which each letter in the plaintext is replaced by a letter some fixed number of positions down the alphabet.</p>
            </motion.footer>

          </motion.div>
        </div>
      </GridBackground>
    </>
  );
}
