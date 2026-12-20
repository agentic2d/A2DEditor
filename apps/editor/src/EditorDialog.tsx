import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './editor-dialog.css';
type DialogProps = {
    title: string;
    children: ReactNode;
    descriptionId?: string;
    cancelLabel: string;
    onCancel: () => void;
    confirm?: {
        label: string;
        disabled?: boolean;
    } & ({
        action: () => void;
        form?: never;
    } | {
        form: string;
        action?: never;
    });
};
export function EditorDialog({ title, children, descriptionId, cancelLabel, onCancel, confirm, }: DialogProps) {
    const titleId = useId();
    const dialog = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        const element = dialog.current!;
        element.showModal();
        element.querySelector<HTMLInputElement>('form input')?.focus();
        return () => element.close();
    }, []);
    return createPortal(<dialog ref={dialog} className="editor-dialog" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={onCancel} onKeyDown={(event) => event.stopPropagation()}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <footer>
        <button type="button" autoFocus onClick={onCancel}>
          {cancelLabel}
        </button>
        {confirm && (<button type={confirm.form ? 'submit' : 'button'} form={confirm.form} className="dialog-confirm" disabled={confirm.disabled} onClick={confirm.action}>
            {confirm.label}
          </button>)}
      </footer>
    </dialog>, document.body);
}
