import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import App from './App';
import type { Note } from './notes';

const first = { id: 8, title: 'خرید', description: 'کتاب', isComplete: false };
const second = { id: 9, title: 'مطالعه', description: 'كتاب جدید', isComplete: true };

beforeAll(() => {
  // jsdom does not implement modal dialogs. Native focus and Escape are tested in the browser.
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
  HTMLDialogElement.prototype.close ??= function () { this.open = false; };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

function load(notes: Note[]) {
  localStorage.setItem('notes', JSON.stringify(notes));
  render(<App />);
}

const saved = () => JSON.parse(localStorage.getItem('notes')!);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const change = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } });

it('rejects whitespace, saves color and multiline text and renders them after remount', () => {
  render(<App />);
  click('نوشتن اولین یادداشت');
  const [title, body] = screen.getAllByRole('textbox');
  change(title, '  ');
  click('ذخیره یادداشت');
  expect(screen.getAllByText(/را بنویس/)).toHaveLength(2);
  expect(localStorage.getItem('notes')).toBeNull();

  change(title, ' سفر ');
  change(body, 'رشت\nانزلی');
  fireEvent.click(screen.getByRole('radio', { name: 'یاسی' }));
  click('ذخیره یادداشت');
  expect(saved()).toEqual([{
    title: 'سفر', description: 'رشت\nانزلی', isComplete: false, id: expect.any(Number), color: 'lilac',
  }]);
  cleanup();
  render(<App />);
  click('خواندن سفر');
  expect(screen.getByRole('dialog').textContent).toContain('رشت\nانزلی');
});

it('preserves a completed legacy note and its extra fields when editing', () => {
  const legacy = { ...second, extra: 42 };
  load([first, legacy]);
  click('ویرایش مطالعه');
  change(screen.getByRole('textbox', { name: 'عنوان' }), 'خواندن');
  click('ذخیره تغییرات');
  expect(saved()[0]).toEqual(first);
  expect(saved()[1]).toMatchObject({ ...legacy, title: 'خواندن' });
});

it('searches Persian and Arabic variants and only deletes visible matches after confirmation', () => {
  const other = { ...first, id: 15, description: 'شیر' };
  load([first, second, other]);
  change(screen.getByRole('searchbox'), 'کتاب');
  expect(screen.getAllByRole('article')).toHaveLength(2);
  click(/^انجام نشده/);
  click('عملیات گروهی');
  click(/^حذف نتایج/);
  expect(screen.getByRole('dialog').textContent).toContain('۱ یادداشت از نتایج فعلی');
  click('انصراف');
  expect(saved()).toEqual([first, second, other]);
  click('عملیات گروهی');
  click(/^حذف نتایج/);
  click('حذف');
  expect(saved()).toEqual([second, other]);
  click('نمایش همه یادداشت‌ها');
  expect(screen.getAllByRole('article')).toHaveLength(2);
});

it('limits completion to visible open notes and allows reopening a note', () => {
  load([first, second, { ...first, id: 11, title: 'ورزش', description: 'شنا' }]);
  change(screen.getByRole('searchbox'), 'کتاب');
  click('عملیات گروهی');
  click(/^تکمیل نتایج/);
  click('تکمیل');
  expect(saved().map((note: Note) => note.isComplete)).toEqual([true, true, false]);
  click(/بازگرداندن.*خرید/);
  click('بازگردانی');
  expect(saved()[0]).toEqual(first);
});

it('keeps the previous data and draft visible when a write fails', () => {
  load([first]);
  click('ویرایش خرید');
  change(screen.getByRole('textbox', { name: 'عنوان' }), 'عنوان تازه');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  click('ذخیره تغییرات');
  expect(screen.getByRole('alert').textContent).toContain('ذخیره نشد');
  expect(screen.getByDisplayValue('عنوان تازه')).toBeTruthy();
  expect(saved()).toEqual([first]);
});

it('does not overwrite a newer collection when confirming a stale deletion', () => {
  load([first]);
  click('حذف خرید');
  localStorage.setItem('notes', JSON.stringify([first, second]));
  click('حذف');
  expect(within(screen.getByRole('dialog')).getByRole('alert')).toBeTruthy();
  expect(saved()).toEqual([first, second]);
});

it.each(['{', 'null', '[{}]'])('leaves unreadable storage intact (%s)', (value) => {
  localStorage.setItem('notes', value);
  render(<App />);
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'یادداشت جدید' }).disabled).toBe(true);
  click('تلاش دوباره');
  expect(localStorage.getItem('notes')).toBe(value);
});
