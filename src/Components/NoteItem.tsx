import { Check, Pencil, Trash2 } from 'lucide-react';
import type { Note } from '../notes';

type Props = {
  note: Note;
  onRead: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
};

export default function NoteItem({ note, onRead, onEdit, onDelete, onToggle }: Props) {
  const { isComplete, title, description } = note;
  const toggleLabel = isComplete ? 'بازگرداندن به انجام‌نشده' : 'علامت زدن به عنوان انجام‌شده';

  return (
    <article data-color={note.color ?? 'paper'}>
      <button className="preview" onClick={onRead} aria-label={'خواندن ' + title}>
        <span className="title" dir="auto">{title}</span>
        <span className="description" dir="auto">{description}</span>
      </button>
      <div className="note-actions">
        <button className="status" title={toggleLabel} aria-label={toggleLabel + '، ' + title}
          onClick={onToggle}>
          <span className={isComplete ? 'checked' : ''}>
            {isComplete && <Check size={16} strokeWidth={3} />}
          </span>
          {isComplete ? 'انجام شده' : 'انجام نشده'}
        </button>
        <button className="icon" aria-label={'ویرایش ' + title} title="ویرایش" onClick={onEdit}>
          <Pencil size={20} />
        </button>
        <button className="icon delete" aria-label={'حذف ' + title} title="حذف" onClick={onDelete}>
          <Trash2 size={20} />
        </button>
      </div>
    </article>
  );
}
