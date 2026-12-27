import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type Props = {
  title: string;
  children: ReactNode;
  onClose: () => void;
};

export default function Dialog({ title, children, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = ref.current!;
    element.showModal();
    element.querySelector<HTMLElement>('[data-focus]')?.focus();
    return () => element.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}>
      <div className="sheet">
        <div className="dialog-heading">
          <h2 id="dialog-title" dir="auto">{title}</h2>
          <button type="button" className="icon" aria-label="بستن" onClick={onClose}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
