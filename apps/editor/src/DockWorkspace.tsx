import { tr } from './i18n';
import type { FileCommand } from './A2dFiles';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createDockview, themeDark, type AddPanelOptions } from 'dockview';
import 'dockview/dist/styles/dockview.css';
import './workspace-navigation.css';
const compactTimelineHeight = 90;
const expandedTimelineHeight = 184;
const titles: Record<string, string> = {
    editor: tr('Editor canvas'),
    history: tr('Workspace history'),
    preview: tr('SDK preview'),
    hierarchy: tr('Object hierarchy'),
    currentTool: tr('Current tool'),
    properties: tr('Object properties'),
    project: tr('Project and materials'),
    parameters: tr('Parameters'),
    animation: tr('Animation'),
    expressions: tr('Expressions'),
    shortcuts: tr('Shortcut settings'),
    tools: tr('Validation tools'),
    mcp: tr('MCP connection'),
};
export function DockWorkspace({ panels, menu, hasMotions, fileBusy, onFileCommand, }: {
    panels: Record<string, ReactNode>;
    menu?: ReactNode;
    hasMotions: boolean;
    fileBusy: boolean;
    onFileCommand: (command: FileCommand) => void;
}) {
    useEffect(() => {
        const dismiss = (event: Event) => {
            const target = event.target;
            if (!(target instanceof Element))
                return;
            for (const menu of document.querySelectorAll<HTMLDetailsElement>('.dock-navigation > details[open]')) {
                if (!menu.contains(target))
                    menu.open = false;
            }
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || document.querySelector('dialog[open]'))
                return;
            const menu = document.querySelector<HTMLDetailsElement>('.dock-navigation > details[open]');
            if (!menu)
                return;
            event.preventDefault();
            event.stopPropagation();
            menu.open = false;
            menu.querySelector('summary')?.focus();
        };
        document.addEventListener('pointerdown', dismiss, true);
        document.addEventListener('click', dismiss, true);
        document.addEventListener('keydown', escape, true);
        return () => {
            document.removeEventListener('pointerdown', dismiss, true);
            document.removeEventListener('click', dismiss, true);
            document.removeEventListener('keydown', escape, true);
        };
    }, []);
    const hasMotionsRef = useRef(hasMotions);
    const resizeTimeline = useRef<(expanded: boolean) => void>(() => { });
    useEffect(() => {
        hasMotionsRef.current = hasMotions;
        resizeTimeline.current(hasMotions);
    }, [hasMotions]);
    const host = useRef<HTMLDivElement>(null);
    const reveal = useRef<(id: string) => void>(() => { });
    const [activeWorkspace, setActiveWorkspace] = useState<'editor' | 'preview'>('editor');
    const [openPanels, setOpenPanels] = useState<string[]>([]);
    const [containers] = useState(() => Object.fromEntries(Object.keys(panels).map((id) => [id, document.createElement('div')])));
    useEffect(() => {
        const element = host.current!;
        const dock = createDockview(element, {
            theme: themeDark,
            disableFloatingGroups: true,
            getTabContextMenuItems: () => [],
            createComponent: ({ id }) => {
                containers[id]!.style.height = '100%';
                return { element: containers[id]!, init() { } };
            },
        });
        const add = (id: string, referencePanel?: string, direction?: 'left' | 'right' | 'below', size?: number, position?: AddPanelOptions['position']) => dock.addPanel({
            id,
            component: id,
            title: titles[id]!,
            renderer: 'always',
            position: position ?? (referencePanel ? { referencePanel, direction } : undefined),
            initialWidth: direction !== 'below' ? size : undefined,
            initialHeight: direction === 'below' ? size : undefined,
        });
        const narrow = window.matchMedia('(max-width: 959px)');
        const populate = () => {
            const { clientWidth, clientHeight } = element;
            dock.layout(clientWidth, clientHeight);
            add('editor');
            add('hierarchy', 'editor', narrow.matches ? undefined : 'left', 240);
            add('project', 'hierarchy');
            add('parameters', 'editor', narrow.matches ? undefined : 'right', 320);
            add('expressions', 'parameters');
            add('properties', 'parameters');
            add('currentTool', 'parameters');
            add('animation', 'editor', narrow.matches ? undefined : 'below', hasMotionsRef.current ? expandedTimelineHeight : compactTimelineHeight);
            dock.getPanel('hierarchy')?.api.setActive();
            dock.getPanel('parameters')?.api.setActive();
            dock.getPanel('editor')?.api.setActive();
        };
        const previousGroups = new Map<string, string>();
        const syncPanels = () => setOpenPanels(dock.panels.map((panel) => panel.id));
        const added = dock.onDidAddPanel(syncPanels);
        const activeChanged = dock.onDidActivePanelChange(({ panel }) => {
            if (panel?.id === 'preview' || panel?.id === 'editor') {
                setActiveWorkspace(panel.id);
            }
            else if (dock.getPanel('preview')?.api.group.activePanel?.id !== 'preview') {
                setActiveWorkspace('editor');
            }
        });
        const removed = dock.onDidRemovePanel((panel) => {
            previousGroups.set(panel.id, panel.api.group.id);
            if (panel.id === 'preview')
                setActiveWorkspace('editor');
            syncPanels();
        });
        populate();
        reveal.current = (id) => {
            if (!containers[id])
                return;
            let panel = dock.getPanel(id);
            if (!panel) {
                const previousGroup = previousGroups.get(id);
                const existingGroup = previousGroup && dock.getGroup(previousGroup);
                const editor = dock.getPanel('editor');
                const left = dock.getPanel('hierarchy') ?? dock.getPanel('project');
                const right = ['parameters', 'expressions', 'properties', 'currentTool']
                    .map((name) => dock.getPanel(name))
                    .find(Boolean);
                const leftPanel = id === 'hierarchy' || id === 'project';
                const rightPanel = ['parameters', 'expressions', 'properties', 'currentTool'].includes(id);
                const anchor = narrow.matches
                    ? (editor ?? dock.activePanel)
                    : (leftPanel && left) || (rightPanel && right) || editor || dock.activePanel;
                const direction = narrow.matches || existingGroup || !editor
                    ? undefined
                    : leftPanel && !left
                        ? 'left'
                        : rightPanel && !right
                            ? 'right'
                            : id === 'animation'
                                ? 'below'
                                : undefined;
                panel = add(id, anchor?.id, direction, direction === 'left'
                    ? 240
                    : direction === 'right'
                        ? 320
                        : direction === 'below'
                            ? hasMotionsRef.current
                                ? expandedTimelineHeight
                                : compactTimelineHeight
                            : undefined, existingGroup ? { referenceGroup: existingGroup.id } : undefined);
            }
            panel.api.setActive();
        };
        resizeTimeline.current = (expanded) => {
            const group = dock.getPanel('animation')?.api.group;
            if (!narrow.matches && group?.panels.length === 1) {
                group.api.setSize({ height: expanded ? expandedTimelineHeight : compactTimelineHeight });
            }
        };
        const expandTimeline = () => resizeTimeline.current(true);
        window.addEventListener('editor-expand-timeline', expandTimeline);
        const openPanel = (event: Event) => reveal.current((event as CustomEvent<string>).detail);
        window.addEventListener('editor-open-panel', openPanel);
        const revealTool = () => {
            if (!narrow.matches)
                reveal.current('currentTool');
        };
        window.addEventListener('editor-reveal-current-tool', revealTool);
        const reset = () => {
            dock.clear();
            previousGroups.clear();
            setActiveWorkspace('editor');
            populate();
        };
        narrow.addEventListener('change', reset);
        element.addEventListener('reset-layout', reset);
        const resize = new ResizeObserver(() => dock.layout(element.clientWidth, element.clientHeight));
        resize.observe(element);
        return () => {
            element.removeEventListener('reset-layout', reset);
            narrow.removeEventListener('change', reset);
            resize.disconnect();
            window.removeEventListener('editor-open-panel', openPanel);
            window.removeEventListener('editor-expand-timeline', expandTimeline);
            resizeTimeline.current = () => { };
            window.removeEventListener('editor-reveal-current-tool', revealTool);
            added.dispose();
            removed.dispose();
            activeChanged.dispose();
            dock.dispose();
            reveal.current = () => { };
        };
    }, [containers]);
    return (<>
      <nav aria-label={tr('Workspace navigation')} className="dock-navigation editor-menubar">
        <details className="edit-menu" onToggle={(event) => {
            if (!event.currentTarget.open)
                event.currentTarget.querySelector('details')?.removeAttribute('open');
        }}>
          <summary>{tr('File')}</summary>
          <div role="group" aria-label={tr('File')}>
            {([
            ['open', 'Open project'],
            ['save', 'Save workspace'],
            ['export', 'Export runtime from menu'],
        ] as const).map(([command, label]) => (<button key={command} disabled={fileBusy} onClick={(event) => {
                reveal.current('project');
                const details = event.currentTarget.closest('details');
                details?.removeAttribute('open');
                details?.querySelector('summary')?.focus();
                onFileCommand(command);
            }}>
                {tr(label)}
              </button>))}
            <details>
              <summary>{tr('Settings')}</summary>
              <button onClick={(event) => {
            reveal.current('mcp');
            event.currentTarget
                .closest('nav')
                ?.querySelectorAll('details[open]')
                .forEach((item) => item.removeAttribute('open'));
        }}>
                {tr('MCP connection')}
              </button>
              {panels.shortcuts && (<button onClick={(event) => {
                reveal.current('shortcuts');
                event.currentTarget
                    .closest('nav')
                    ?.querySelectorAll('details[open]')
                    .forEach((item) => item.removeAttribute('open'));
            }}>
                  {tr('Shortcut settings')}
                </button>)}
            </details>
          </div>
        </details>
        {menu}
        <details className="edit-menu">
          <summary>{tr('Utilities')}</summary>
          <div role="group" aria-label={tr('Utilities')}>
            {Object.entries({ tools: tr('Sampling validation'), mcp: tr('MCP connection') }).map(([id, title]) => (<a key={id} href={`#${id}`} onClick={(event) => {
                event.preventDefault();
                reveal.current(id);
                event.currentTarget.closest('details')?.removeAttribute('open');
            }}>
                  {title}
                </a>))}
          </div>
        </details>
        <details className="edit-menu panel-picker">
          <summary>{tr('Panels')}</summary>
          <div role="group" aria-label={tr('Panels')}>
            {([true, false] as const).map((open) => {
            const entries = Object.entries(titles).filter(([id]) => panels[id] && openPanels.includes(id) === open);
            if (!entries.length)
                return null;
            const label = tr(open ? 'Open panels' : 'Closed panels');
            return (<div role="group" aria-label={label} key={label}>
                  <p>{label}</p>
                  {entries.map(([id, title]) => (<button key={id} onClick={(event) => {
                        reveal.current(id);
                        const details = event.currentTarget.closest('details');
                        details?.removeAttribute('open');
                        details?.querySelector('summary')?.focus();
                    }}>
                      {title}
                    </button>))}
                </div>);
        })}
            <button onClick={(event) => {
            host.current?.dispatchEvent(new Event('reset-layout'));
            const details = event.currentTarget.closest('details');
            details?.removeAttribute('open');
            details?.querySelector('summary')?.focus();
        }}>
              {tr('Reset layout')}
            </button>
          </div>
        </details>
      </nav>
      <nav aria-label={tr('Workspaces')} className="dock-navigation workspace-switcher">
        {(['editor', 'preview'] as const).map((id) => (<a href={`#${id}`} key={id} aria-current={activeWorkspace === id ? 'true' : undefined} onClick={(event) => {
                event.preventDefault();
                reveal.current(id);
            }}>
            {tr(id === 'editor' ? 'Edit workspace' : 'SDK preview')}
          </a>))}
      </nav>
      <div ref={host} className="dock-workspace"/>
      {Object.entries(panels).map(([id, content]) => createPortal(<div className="dock-panel-content">{content}</div>, containers[id]!, id))}
    </>);
}
