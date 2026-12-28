import { useEffect, useState } from 'react';
import {
  CalendarDays, CheckCheck, CircleCheck, Ellipsis, LayoutGrid, List,
  Pencil, Plus, SearchX, Trash2, TriangleAlert,
} from 'lucide-react';
import Header from './Components/Header';
import Dialog from './Components/Dialog';
import Editor from './Components/Editor';
import NoteItem from './Components/NoteItem';
import { digits, readNotes, searchNotes, type Filter, type Note } from './notes';

type Modal =
  | { kind: 'edit'; note?: Note }
  | { kind: 'read'; note: Note }
  | { kind: 'actions' }
  | { kind: 'delete' | 'finish' | 'reopen'; note?: Note };

const filters = { all: 'همه', open: 'انجام نشده', done: 'انجام شده' };
const actions = { delete: 'حذف', finish: 'تکمیل', reopen: 'بازگردانی' };
const calendar = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' });

function todayLabel() {
  const parts = calendar.formatToParts(new Date());
  const { weekday, day, month, year } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return [weekday + '،', day, month, year].join(' ');
}

function readPreference(key: string) {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function savePreference(key: string, value: boolean) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Appearance still works for this session when storage is disabled.
  }
}

export default function App() {
  const [library, setLibrary] = useState(readNotes);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [list, setList] = useState(() => readPreference('amin-note.list'));
  const [dark, setDark] = useState(() => readPreference('amin-note.dark'));
  const [modal, setModal] = useState<Modal | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [today, setToday] = useState(todayLabel);

  useEffect(() => {
    const timer = setInterval(() => setToday(todayLabel()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const notes = library?.notes ?? [];
  const matches = searchNotes(notes, query);
  const open = matches.filter((note) => !note.isComplete);
  const done = matches.filter((note) => note.isComplete);
  const groups = { all: matches, open, done };
  const visible = groups[filter];
  const pending = filter === 'done' ? [] : open;
  const filtered = filter !== 'all' || query.trim() !== '';

  function resetFilters() {
    setFilter('all');
    setQuery('');
  }

  function show(next: Modal | null) {
    setError('');
    setNotice('');
    setModal(next);
  }

  function close() {
    show(null);
  }

  function save(next: Note[], message: string) {
    if (!library) return;
    try {
      if (localStorage.getItem('notes') !== library.raw) {
        setError('یادداشت‌ها در صفحه دیگری تغییر کرده‌اند. تغییراتت را کپی کن و صفحه را دوباره باز کن.');
        return;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem('notes', raw);
      setLibrary({ notes: next, raw });
    } catch {
      setError('ذخیره نشد. فضای خالی و دسترسی مرورگر به حافظه را بررسی کن.');
      return;
    }
    if (!next.length || (modal?.kind === 'edit' && !modal.note)) resetFilters();
    close();
    setNotice(message);
  }

  const create = () => show({ kind: 'edit' });
  const confirm = modal && (modal.kind === 'delete' || modal.kind === 'finish' || modal.kind === 'reopen')
    ? modal : null;
  const selection = confirm?.note ? [confirm.note] : confirm?.kind === 'finish' ? pending : visible;

  function confirmAction() {
    if (!confirm) return;
    const targets = new Set(selection);
    if (confirm.kind === 'delete') {
      save(notes.filter((note) => !targets.has(note)), 'حذف شد.');
    } else {
      const isComplete = confirm.kind === 'finish';
      save(notes.map((note) => targets.has(note) ? { ...note, isComplete } : note),
        isComplete ? 'انجام شد.' : 'به انجام‌نشده‌ها برگشت.');
    }
  }

  return (
    <div className="app" data-theme={dark ? 'dark' : 'light'}>
      <Header dark={dark} query={query} onSearch={setQuery} onToggleTheme={() => {
        setDark(!dark);
        savePreference('amin-note.dark', !dark);
      }} />
      <main className="shell">
        <div className="intro">
          <div>
            <h1>یادداشت‌های <span className="underline">من</span></h1>
            <p className="date"><CalendarDays size={18} />{today}</p>
          </div>
          <button className="primary create" onClick={create} disabled={!library}>
            <Plus /> یادداشت جدید
          </button>
        </div>

        <div className="toolbar">
          <div className="filters" role="group" aria-label="فیلتر وضعیت">
            {(Object.keys(filters) as Filter[]).map((key) => (
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {filters[key]} <span>{digits(groups[key].length)}</span>
              </button>
            ))}
          </div>
          <div className="tools">
            <div className="views" role="group" aria-label="نحوه نمایش">
              {[false, true].map((useList) => {
                const label = useList ? 'نمای فهرستی' : 'نمای شبکه‌ای';
                return (
                  <button key={label} className="icon" title={label} aria-label={label}
                    aria-pressed={list === useList} onClick={() => {
                      setList(useList);
                      savePreference('amin-note.list', useList);
                    }}>
                    {useList ? <List size={20} /> : <LayoutGrid size={20} />}
                  </button>
                );
              })}
            </div>
            <button className="icon more" aria-label="عملیات گروهی" title="عملیات گروهی"
              disabled={!visible.length} onClick={() => show({ kind: 'actions' })}>
              <Ellipsis />
            </button>
          </div>
        </div>

        {!library ? (
          <section className="empty">
            <TriangleAlert size={44} />
            <h2>یادداشت‌ها باز نشدند</h2>
            <p role="alert">خواندن داده‌های مرورگر ممکن نیست. برای حفظ اطلاعات، ذخیره غیرفعال است.</p>
            <button className="secondary" onClick={() => setLibrary(readNotes())}>تلاش دوباره</button>
          </section>
        ) : visible.length ? (
          <section className={list ? 'notes list' : 'notes grid'} aria-label="یادداشت‌ها">
            {[...visible].reverse().map((note) => (
              <NoteItem key={note.id} note={note}
                onRead={() => show({ kind: 'read', note })}
                onEdit={() => show({ kind: 'edit', note })}
                onDelete={() => show({ kind: 'delete', note })}
                onToggle={() => show({ kind: note.isComplete ? 'reopen' : 'finish', note })} />
            ))}
          </section>
        ) : notes.length ? (
          <section className="empty">
            <SearchX size={46} />
            <h2>یادداشتی پیدا نشد</h2>
            <p>جستجو یا فیلتر وضعیت را تغییر بده.</p>
            <button className="secondary" onClick={resetFilters}>نمایش همه یادداشت‌ها</button>
          </section>
        ) : (
          <section className="empty">
            <img src="./sleeping-cat.webp" alt="" width="920" height="613" />
            <h2>هنوز یادداشتی نداری</h2>
            <p>اولین یادداشت رو بنویس تا اینجا ببینیش.</p>
            <button className="write" onClick={create}>
              <Pencil size={22} /> <span className="underline">نوشتن اولین یادداشت</span>
            </button>
          </section>
        )}
      </main>
      <footer className="shell developer">
        <a href="https://aminabdi.vercel.app/fa">امین عبدی</a>، مهندس نرم‌افزار · <a href="https://aminabdi.vercel.app/fa#contact">تماس با من</a>
      </footer>

      {modal?.kind === 'edit' && (
        <Editor note={modal.note} onClose={close} error={error} onSave={(fields) => {
          if (modal.note) {
            save(notes.map((note) => note === modal.note ? { ...note, ...fields } : note), 'تغییرات ذخیره شد.');
          } else {
            save([...notes, { id: Date.now(), isComplete: false, ...fields }], 'یادداشت ذخیره شد.');
          }
        }} />
      )}
      {modal?.kind === 'read' && (
        <Dialog title={modal.note.title} onClose={close}>
          <p className="full-text" dir="auto">{modal.note.description}</p>
          <button className="primary" onClick={() => show({ kind: 'edit', note: modal.note })}>
            <Pencil size={19} /> ویرایش یادداشت
          </button>
        </Dialog>
      )}
      {modal?.kind === 'actions' && (
        <Dialog title="عملیات گروهی" onClose={close}>
          <div className="action-list">
            <button disabled={!pending.length} onClick={() => show({ kind: 'finish' })}>
              <CheckCheck /> تکمیل {filtered ? 'نتایج' : 'همه'} ({digits(pending.length)})
            </button>
            <button className="delete" onClick={() => show({ kind: 'delete' })}>
              <Trash2 /> حذف {filtered ? 'نتایج' : 'همه'} ({digits(visible.length)})
            </button>
          </div>
        </Dialog>
      )}
      {confirm && (
        <Dialog title={actions[confirm.kind] + ' یادداشت' + (confirm.note ? '' : '‌ها')} onClose={close}>
          <p className="question">
            {confirm.note ? <>یادداشت «<bdi>{confirm.note.title}</bdi>»</>
              : digits(selection.length) + ' یادداشت ' + (filtered ? 'از نتایج فعلی' : 'از کل یادداشت‌ها')}
            {' '}{actions[confirm.kind]} شود؟
            {confirm.kind === 'delete' && ' این کار برگشت‌پذیر نیست.'}
          </p>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="buttons">
            <button className={confirm.kind === 'delete' ? 'danger' : 'primary'} onClick={confirmAction}>
              {actions[confirm.kind]}
            </button>
            <button className="secondary" data-focus onClick={close}>انصراف</button>
          </div>
        </Dialog>
      )}
      <div role="status" className="toast">
        {notice && <><CircleCheck size={20} />{notice}</>}
      </div>
    </div>
  );
}
