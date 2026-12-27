export const colors = {
  paper: 'سفید',
  lemon: 'زرد',
  lilac: 'یاسی',
  mint: 'سبز',
  rose: 'صورتی',
  peach: 'هلویی',
};

export type Color = keyof typeof colors;
export type Note = {
  id: number;
  title: string;
  description: string;
  isComplete: boolean;
  color?: Color;
};

export type Filter = 'all' | 'open' | 'done';
export const digits = new Intl.NumberFormat('fa-IR').format;

function normalize(text: string) {
  return text.toLowerCase().replaceAll('ي', 'ی').replaceAll('ك', 'ک')
    .replace(/[\s\u200c]+/g, ' ').trim();
}

export function searchNotes(notes: Note[], query: string) {
  const keyword = normalize(query);
  if (!keyword) return notes;
  return notes.filter(({ title, description }) =>
    normalize(title).includes(keyword) || normalize(description).includes(keyword)
  );
}

export function readNotes() {
  try {
    const raw = localStorage.getItem('notes');
    const notes: unknown = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(notes)) return null;

    for (const note of notes) {
      if (!Number.isSafeInteger(note?.id) || typeof note.title !== 'string'
        || typeof note.description !== 'string' || typeof note.isComplete !== 'boolean') {
        return null;
      }
    }
    return { raw, notes: notes as Note[] };
  } catch {
    return null;
  }
}
