import { useState, type SubmitEvent } from 'react';
import { Check } from 'lucide-react';
import { colors, type Color, type Note } from '../notes';
import Dialog from './Dialog';

type Props = {
  note?: Note;
  onSave: (fields: Pick<Note, 'title' | 'description' | 'color'>) => void;
  onClose: () => void;
  error: string;
};

export default function Editor({ note, onSave, onClose, error }: Props) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [description, setDescription] = useState(note?.description ?? '');
  const [color, setColor] = useState<Color>(note?.color ?? 'paper');
  const [submitted, setSubmitted] = useState(false);
  const titleMissing = submitted && !title.trim();
  const bodyMissing = submitted && !description.trim();

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!title.trim() || !description.trim()) {
      event.currentTarget.querySelector<HTMLElement>(!title.trim() ? 'input' : 'textarea')?.focus();
      return;
    }
    onSave({ title: title.trim(), description: description.trim(), color });
  }

  return (
    <Dialog title={note ? 'ویرایش یادداشت' : 'یادداشت جدید'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label>
          عنوان
          <input type="text" dir="auto" required data-focus value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={titleMissing} aria-describedby={titleMissing ? 'title-error' : undefined} />
          {titleMissing && <span id="title-error" className="error">عنوان را بنویس.</span>}
        </label>
        <label>
          متن یادداشت
          <textarea dir="auto" required rows={5} value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={bodyMissing} aria-describedby={bodyMissing ? 'body-error' : undefined} />
          {bodyMissing && <span id="body-error" className="error">متن یادداشت را بنویس.</span>}
        </label>
        <fieldset>
          <legend>رنگ یادداشت</legend>
          <div className="swatches">
            {(Object.keys(colors) as Color[]).map((value) => (
              <label key={value} title={colors[value]} data-color={value}>
                <input type="radio" name="color" checked={color === value}
                  aria-label={colors[value]} onChange={() => setColor(value)} />
                <span>{color === value && <Check size={19} />}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="buttons">
          <button className="primary" type="submit">{note ? 'ذخیره تغییرات' : 'ذخیره یادداشت'}</button>
          <button className="secondary" type="button" onClick={onClose}>انصراف</button>
        </div>
      </form>
    </Dialog>
  );
}
