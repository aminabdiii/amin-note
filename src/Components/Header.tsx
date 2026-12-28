import { useEffect, useRef } from 'react';
import { Moon, Search, Send, Sun, X } from 'lucide-react';

type Props = {
  dark: boolean;
  onToggleTheme: () => void;
  query: string;
  onSearch: (value: string) => void;
};

export default function Header({ dark, onToggleTheme, query, onSearch }: Props) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyK'
          && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        input.current?.select();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  const themeLabel = dark ? 'حالت روشن' : 'حالت تاریک';

  return (
    <header>
      <div className="shell topbar">
        <div className="brand">
          <img src="./icon-192.png" width="48" height="48" alt="" />
          امین نوت
        </div>
        <div className="search" role="search">
          <Search size={21} />
          <input
            ref={input}
            type="search"
            aria-label="جستجو در یادداشت‌ها"
            aria-keyshortcuts="Control+k Meta+k"
            placeholder="جستجو در یادداشت‌ها"
            value={query}
            onChange={(event) => onSearch(event.target.value)}
          />
          {query ? (
            <button className="icon" aria-label="پاک کردن جستجو" onClick={() => {
              onSearch('');
              input.current?.focus();
            }}>
              <X size={18} />
            </button>
          ) : (
            <kbd dir="ltr">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
          )}
        </div>
        <div className="utilities">
          <button className="icon" aria-label={themeLabel} title={themeLabel} onClick={onToggleTheme}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <a className="icon" href="https://t.me/AminAP9" target="_blank" rel="noreferrer"
            title="تلگرام امین عبدی" aria-label="تلگرام امین عبدی">
            <Send />
          </a>
        </div>
      </div>
    </header>
  );
}
