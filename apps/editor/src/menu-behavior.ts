import './motion.css';
export function invokeMenuAction(dismiss: () => void, focusCanvas: () => void, action: () => void, { keepsMenu = false, opensDialog = false } = {}): void {
    if (!keepsMenu)
        dismiss();
    action();
    if (!keepsMenu && !opensDialog)
        focusCanvas();
}
export function submenuPosition(anchor: {
    left: number;
    right: number;
    top: number;
}, window: {
    width: number;
    height: number;
}, popup: {
    width: number;
    height: number;
}, parentWidth: number, overlap: number, margin: number): {
    x: number;
    y: number;
    opensLeft: boolean;
} {
    const right = anchor.left + overlap;
    const left = anchor.left - parentWidth - popup.width - overlap;
    const maxX = Math.max(margin, window.width - popup.width - margin);
    const opensLeft = right + popup.width > window.width - margin &&
        (left >= margin || anchor.left - parentWidth > window.width - anchor.left);
    return {
        x: Math.min(maxX, Math.max(margin, opensLeft ? left : right)),
        y: Math.min(Math.max(margin, window.height - popup.height - margin), Math.max(margin, anchor.top)),
        opensLeft,
    };
}
export function menuOpensLeft(element: Element): boolean {
    return element.closest<HTMLElement>('[data-menu-opens-left]')?.dataset.menuOpensLeft === 'true';
}
export interface MenuSecondLevelOptions {
    anchor: HTMLElement;
    content: HTMLElement;
    parentWidth?: number;
    density?: number;
    focusable?: boolean;
    onDismissRequest: () => void;
}
export function menuSecondLevel(options: MenuSecondLevelOptions): () => void {
    const { anchor, content, onDismissRequest, focusable = true, density = 1 } = options;
    const document = anchor.ownerDocument;
    const window = document.defaultView!;
    const previousFocus = document.activeElement;
    const popup = document.createElement('div');
    popup.classList.add('editor-menu-popup');
    popup.dataset.motionState = 'entering';
    popup.setAttribute('role', 'menu');
    popup.tabIndex = -1;
    Object.assign(popup.style, {
        position: 'fixed',
        zIndex: '1000',
        padding: `${4 * density}px 0`,
        boxSizing: 'border-box',
        overflowY: 'auto',
    });
    const originalParent = content.parentNode;
    const originalNext = content.nextSibling;
    popup.append(content);
    document.body.append(popup);
    const position = () => {
        const rect = anchor.getBoundingClientRect();
        popup.style.maxHeight = `${Math.max(120 * density, window.innerHeight - 24 * density)}px`;
        const bounds = popup.getBoundingClientRect();
        const result = submenuPosition(rect, { width: window.innerWidth, height: window.innerHeight }, bounds, (options.parentWidth ?? 0) * density, 4 * density, 12 * density);
        popup.style.left = `${result.x}px`;
        popup.style.top = `${result.y}px`;
        popup.dataset.menuOpensLeft = String(result.opensLeft);
    };
    const pointer = (event: PointerEvent) => {
        if (event.target instanceof window.Node &&
            !popup.contains(event.target) &&
            !anchor.contains(event.target))
            onDismissRequest();
    };
    const key = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            onDismissRequest();
        }
    };
    const observer = new window.ResizeObserver(position);
    observer.observe(anchor);
    observer.observe(popup);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', pointer, true);
    if (focusable)
        document.addEventListener('keydown', key);
    position();
    void popup.offsetWidth;
    popup.dataset.motionState = 'open';
    if (focusable)
        popup.focus({ preventScroll: true });
    let disposed = false;
    return () => {
        if (disposed)
            return;
        disposed = true;
        observer.disconnect();
        window.removeEventListener('resize', position);
        window.removeEventListener('scroll', position, true);
        document.removeEventListener('pointerdown', pointer, true);
        document.removeEventListener('keydown', key);
        const heldFocus = popup.contains(document.activeElement);
        const visual = content.cloneNode(true) as HTMLElement;
        visual.removeAttribute('id');
        visual.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
        if (originalParent)
            originalParent.insertBefore(content, originalNext?.parentNode === originalParent ? originalNext : null);
        else
            content.remove();
        popup.append(visual);
        popup.inert = true;
        popup.setAttribute('aria-hidden', 'true');
        popup.dataset.motionState = 'exiting';
        const remove = () => popup.remove();
        popup.addEventListener('transitionend', remove, { once: true });
        const duration = Number.parseFloat(window.getComputedStyle(popup).transitionDuration) * 1000;
        window.setTimeout(remove, Number.isFinite(duration) ? duration + 50 : 0);
        if (heldFocus && previousFocus instanceof HTMLElement && previousFocus.isConnected)
            previousFocus.focus({ preventScroll: true });
    };
}
