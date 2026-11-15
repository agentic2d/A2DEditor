import { tr } from './i18n';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createDockview, themeDark, type DockviewApi } from 'dockview';
import 'dockview/dist/styles/dockview.css';
export function DockWorkspace({ panels, menu, }: {
    panels: Record<string, ReactNode>;
    menu?: ReactNode;
}) {
    const host = useRef<HTMLDivElement>(null);
    const api = useRef<DockviewApi | null>(null);
    const [containers] = useState(() => Object.fromEntries(Object.keys(panels).map((id) => [id, document.createElement('div')])));
    useEffect(() => {
        const dock = createDockview(host.current!, {
            theme: themeDark,
            disableFloatingGroups: true,
            getTabContextMenuItems: () => [],
            createComponent: ({ id }) => {
                containers[id]!.style.height = '100%';
                return { element: containers[id]!, init() { } };
            },
        });
        api.current = dock;
        const add = (id: string, title: string, referencePanel?: string, direction?: 'left' | 'right' | 'below') => dock.addPanel({
            id,
            component: id,
            title,
            renderer: 'always',
            position: referencePanel ? { referencePanel, direction } : undefined,
        });
        const populate = () => {
            add('editor', tr('Editor canvas'));
            add('preview', tr('SDK preview'), 'editor');
            add('project', tr('Project and materials'), 'editor', window.innerWidth < 800 ? undefined : 'left');
            add('parameters', tr('Parameters'), 'editor', window.innerWidth < 800 ? undefined : 'right');
            if (panels.animation)
                add('animation', '动画', 'parameters');
            add('expressions', tr('Expressions'), 'parameters');
            if (panels.shortcuts)
                add('shortcuts', '快捷键设置', 'parameters');
            add('tools', tr('Validation tools'), 'editor');
            add('mcp', tr('MCP connection'), 'editor');
            dock.getPanel('preview')?.api.setActive();
            dock.getPanel('parameters')?.api.setActive();
        };
        populate();
        const openPanel = (event: Event) => dock.getPanel((event as CustomEvent<string>).detail)?.api.setActive();
        window.addEventListener('editor-open-panel', openPanel);
        const narrow = window.matchMedia('(max-width: 799px)');
        const adapt = () => {
            dock.clear();
            populate();
        };
        narrow.addEventListener('change', adapt);
        const reset = () => {
            dock.clear();
            populate();
        };
        host.current!.addEventListener('reset-layout', reset);
        const resize = new ResizeObserver(() => dock.layout(host.current!.clientWidth, host.current!.clientHeight));
        resize.observe(host.current!);
        return () => {
            host.current?.removeEventListener('reset-layout', reset);
            narrow.removeEventListener('change', adapt);
            resize.disconnect();
            window.removeEventListener('editor-open-panel', openPanel);
            dock.dispose();
            api.current = null;
        };
    }, [containers]);
    return (<>
      <nav aria-label={tr('Workspace navigation')} className="dock-navigation editor-menubar">
        <details className="edit-menu">
          <summary>{tr('File')}</summary>
          <div role="group" aria-label={tr('File')}>
            <details>
              <summary>{tr('Settings')}</summary>
              <button onClick={(event) => {
            const dock = api.current;
            if (!dock)
                return;
            if (!dock.getPanel('mcp'))
                dock.addPanel({
                    id: 'mcp',
                    component: 'mcp',
                    title: tr('MCP connection'),
                    renderer: 'always',
                });
            dock.getPanel('mcp')?.api.setActive();
            event.currentTarget
                .closest('nav')
                ?.querySelectorAll('details[open]')
                .forEach((item) => item.removeAttribute('open'));
        }}>
                {tr('MCP connection')}
              </button>
              {panels.shortcuts && (<button onClick={(event) => {
                api.current?.getPanel('shortcuts')?.api.setActive();
                event.currentTarget
                    .closest('nav')
                    ?.querySelectorAll('details[open]')
                    .forEach((item) => item.removeAttribute('open'));
            }}>
                  {tr('Shortcut settings')}
                </button>)}
              <button onClick={(event) => {
            host.current?.dispatchEvent(new Event('reset-layout'));
            event.currentTarget
                .closest('nav')
                ?.querySelectorAll('details[open]')
                .forEach((item) => item.removeAttribute('open'));
        }}>
                {tr('Reset layout')}
              </button>
            </details>
          </div>
        </details>
        {menu}
        {Object.entries({
            project: tr('Project and materials'),
            editor: tr('Mesh and history'),
            preview: tr('Preview and playback'),
            parameters: tr('Parameter inspector'),
            tools: tr('Sampling validation'),
            mcp: tr('MCP connection'),
        }).map(([id, title]) => (<a href={`#${id}`} key={id} onClick={(event) => {
                event.preventDefault();
                api.current?.getPanel(id)?.api.setActive();
            }}>
            {title}
          </a>))}
      </nav>
      <div ref={host} className="dock-workspace"/>
      {Object.entries(panels).map(([id, content]) => createPortal(<div className="dock-panel-content">{content}</div>, containers[id]!, id))}
    </>);
}
