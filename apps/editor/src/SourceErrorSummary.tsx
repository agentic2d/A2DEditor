import { useEffect, useRef, useState, type ReactNode } from 'react';
export function SourceErrorSummary({ children }: {
    children: ReactNode;
}) {
    const host = useRef<HTMLDivElement>(null);
    const [errors, setErrors] = useState<{
        text: string;
        label: string;
    }[]>([]);
    useEffect(() => {
        const el = host.current!;
        let queued = false;
        const update = () => {
            queued = false;
            const next = Array.from(el.querySelectorAll('[role="alert"]')).map((a) => ({
                text: a.textContent ?? '',
                label: a.parentElement?.querySelector('input')?.getAttribute('aria-label') ?? '',
            }));
            setErrors((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
        };
        const observer = new MutationObserver(() => {
            if (!queued) {
                queued = true;
                queueMicrotask(update);
            }
        });
        observer.observe(el, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['aria-invalid'],
        });
        update();
        return () => observer.disconnect();
    }, []);
    return (<>
      <div aria-label="来源错误汇总">
        {errors.length > 0 && (<>
            <p role="status">来源输入存在 {errors.length} 项问题，修正后再预览。</p>
            <ul>
              {errors.map((e, i) => (<li key={i}>
                  <button type="button" onClick={() => {
                    const input = Array.from(host.current!.querySelectorAll('input')).find((v) => v.getAttribute('aria-label') === e.label);
                    input?.scrollIntoView({ block: 'center' });
                    input?.focus();
                }}>
                    {e.text}
                  </button>
                </li>))}
            </ul>
          </>)}
      </div>
      <div ref={host}>{children}</div>
    </>);
}
