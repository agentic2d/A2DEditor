import { EditorDialog } from './EditorDialog';
import { useEffect, useState } from 'react';
import { tr } from './i18n';
import { defaultShortcuts, presetShortcuts, pointerBinding, type ShortcutPreset, shortcutDefinitions, shortcutBinding, validateShortcuts, type ShortcutMap, } from '../../../packages/edit/src/shortcut-registry';
function shortcutLabel(def: (typeof shortcutDefinitions)[number]): string {
    if (def.id === 'canvas.frameView')
        return tr('Frame canvas selection');
    if (def.id === 'canvas.brushAdjustDrag')
        return tr('Brush size and hardness adjustment drag');
    if (def.id === 'canvas.brushAngleDrag')
        return tr('Brush angle adjustment drag');
    return def.label;
}
const storage = 'editor-shortcuts-v1';
const changed = 'editor-shortcuts-changed';
export function useShortcuts() {
    const load = () => {
        try {
            const saved = localStorage.getItem(storage);
            if (saved)
                return validateShortcuts(JSON.parse(saved));
            const legacy = JSON.parse(localStorage.getItem('animation-keymap') ?? '{}') as Record<string, string>;
            const migrated = validateShortcuts(Object.fromEntries(Object.entries(legacy).map(([id, binding]) => [`timeline.${id}`, [binding]])));
            return migrated;
        }
        catch {
            return defaultShortcuts();
        }
    };
    const [map, setMap] = useState<ShortcutMap>(load);
    useEffect(() => {
        const update = () => setMap(load());
        window.addEventListener(changed, update);
        window.addEventListener('storage', update);
        return () => {
            window.removeEventListener(changed, update);
            window.removeEventListener('storage', update);
        };
    }, []);
    const save = (next: ShortcutMap) => {
        const valid = validateShortcuts(next);
        localStorage.setItem(storage, JSON.stringify(valid));
        window.dispatchEvent(new Event(changed));
    };
    return { map, save };
}
export function ShortcutSettings() {
    const { map, save } = useShortcuts();
    const [query, setQuery] = useState(''), [capture, setCapture] = useState<{
        id: string;
        index: number;
    } | null>(null), [error, setError] = useState('');
    useEffect(() => {
        if (!capture)
            return;
        const key = (event: KeyboardEvent) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (event.key === 'Escape') {
                setCapture(null);
                setError('');
                return;
            }
            const binding = shortcutBinding(event);
            if (!binding)
                return;
            try {
                const bindings = [...map[capture.id]!];
                bindings[capture.index] = binding;
                save({ ...map, [capture.id]: bindings });
                setCapture(null);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        };
        const pointer = (event: MouseEvent | WheelEvent) => {
            const target = event.target as Element;
            const dialog = target.closest('dialog');
            if (!dialog || target.closest('button,input,select'))
                return;
            const bounds = dialog.getBoundingClientRect();
            if (event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom)
                return;
            event.preventDefault();
            event.stopImmediatePropagation();
            const input = event instanceof WheelEvent
                ? event.deltaX !== 0
                    ? event.deltaX < 0
                        ? 'WheelLeft'
                        : 'WheelRight'
                    : event.deltaY < 0
                        ? 'WheelUp'
                        : 'WheelDown'
                : `${capture.id.endsWith('Drag') ? 'DragMouse' : 'Mouse'}${event.button + 1}`;
            try {
                const bindings = [...map[capture.id]!];
                bindings[capture.index] = pointerBinding(event, input);
                save({ ...map, [capture.id]: bindings });
                setCapture(null);
                setError('');
            }
            catch (e) {
                setError(String(e));
            }
        };
        window.addEventListener('pointerdown', pointer, true);
        window.addEventListener('wheel', pointer, { capture: true, passive: false });
        window.addEventListener('keydown', key, true);
        return () => {
            window.removeEventListener('keydown', key, true);
            window.removeEventListener('pointerdown', pointer, true);
            window.removeEventListener('wheel', pointer, true);
        };
    }, [capture, map]);
    return (<section aria-label="快捷键设置">
      <h2>统一快捷键设置</h2>
      <select aria-label="快捷键预设" defaultValue="" onChange={(e) => {
            if (e.target.value) {
                save(presetShortcuts(e.target.value as ShortcutPreset));
                setCapture(null);
                setError('');
            }
        }}>
        <option value="">选择预设（覆盖自定义）</option>
        {['PHOTOSHOP', 'BLENDER', 'CUBISM'].map((p) => (<option key={p}>{p}</option>))}
      </select>
      <input aria-label="筛选快捷键" value={query} onChange={(e) => setQuery(e.target.value)}/>
      <button onClick={() => {
            save(defaultShortcuts());
            setCapture(null);
            setError('');
        }}>
        恢复全部快捷键
      </button>
      {shortcutDefinitions
            .filter((d) => `${d.id} ${shortcutLabel(d)} ${d.scope}`.toLowerCase().includes(query.toLowerCase()))
            .map((d) => (<fieldset key={d.id} aria-label={`快捷键 ${d.id}`}>
            <legend>
              {shortcutLabel(d)} [{d.scope}]
            </legend>
            {map[d.id]!.map((b, i) => (<span key={i}>
                <button aria-label={`录制 ${d.id} ${i}`} onClick={() => {
                    setCapture({ id: d.id, index: i });
                    setError('');
                }}>
                  {b}
                </button>
                <button aria-label={`删除绑定 ${d.id} ${i}`} onClick={() => save({ ...map, [d.id]: map[d.id]!.filter((_, j) => j !== i) })}>
                  删除
                </button>
              </span>))}
            <button aria-label={`添加绑定 ${d.id}`} onClick={() => setCapture({ id: d.id, index: map[d.id]!.length })}>
              添加绑定
            </button>
            <button aria-label={`恢复绑定 ${d.id}`} onClick={() => {
                try {
                    save({ ...map, [d.id]: [...d.bindings] });
                    setError('');
                }
                catch (e) {
                    setError(String(e));
                }
            }}>
              恢复默认
            </button>
          </fieldset>))}
      {capture && (<EditorDialog title="录制快捷键" cancelLabel="取消录制" onCancel={() => {
                setCapture(null);
                setError('');
            }}>
          <p>按下新快捷键，或在此窗口内点击鼠标、滚动滚轮。按 Esc 取消。</p>
          {error && <p role="alert">{error}</p>}
        </EditorDialog>)}
      {!capture && error && <p role="alert">{error}</p>}
    </section>);
}
