import './sdk-preview.css';
import { tr } from './i18n';
import { createPortal } from 'react-dom';
import { InfoTip } from './InfoTip';
import { SdkPlayback, type PlaybackCommand } from '../../../packages/render-webgl/src/sdk-playback';
import { renderModelPreview, usePreviewCapture } from './ModelPreview';
import { RenderVideoExport } from './RenderVideoExport';
import { useEffect, useRef, useState } from 'react';
import { connectRenderer, type RendererConnection } from './vendor/renderer.js';
import { parseRelayConfiguration, relayConfigUrl, resolveRelayBase, type RelayConfiguration, } from './relay-discovery';
import { createMcpHandler } from '../../../packages/edit/src/mcp';
import type { EditorKernel, EditorSession } from '../../../packages/edit/src/index';
export function McpConnection({ workspace, motions, session, connectionHost, children, onMotionChange, }: {
    children: React.ReactNode;
    onMotionChange?: (id: string) => void;
    connectionHost?: HTMLElement;
    workspace: EditorKernel;
    motions?: readonly {
        id: string;
        name: string;
    }[];
    session?: EditorSession;
}) {
    const [launchIdentity, setLaunchIdentity] = useState(() => {
        const query = new URLSearchParams(location.search);
        const hash = new URLSearchParams(location.hash.slice(1));
        const authorization = hash.get('Authorization') ?? query.get('Authorization');
        const uuid = hash.get('uuid') ?? query.get('uuid');
        const relay = hash.get('relay') ?? query.get('relay');
        if (!authorization && !uuid)
            return undefined;
        for (const key of ['Authorization', 'uuid', 'relay']) {
            query.delete(key);
            hash.delete(key);
        }
        history.replaceState(null, '', location.pathname + (query.size ? '?' + query : '') + (hash.size ? '#' + hash : ''));
        return { authorization, uuid, relay };
    });
    const [wsPath, setWsPath] = useState('/rpc'), [forwardPath, setForwardPath] = useState('/api'), [manual, setManual] = useState(false);
    const [url, setUrl] = useState(() => launchIdentity?.relay ?? window.location.origin), [status, setStatus] = useState(tr('Disconnected')), [endpoint, setEndpoint] = useState(''), [token, setToken] = useState(''), [busy, setBusy] = useState(false);
    const { capture, portal } = usePreviewCapture(workspace, session);
    const canvas = useRef<HTMLCanvasElement>(null);
    const playback = useRef<SdkPlayback | null>(null);
    const [playState, setPlayState] = useState({
        phase: 'stopped',
        motionId: '',
        time: 0,
        duration: 0,
        loop: false,
        error: '',
    });
    const [copyStatus, setCopyStatus] = useState('');
    const [motionId, setMotionId] = useState(() => motions?.[0]?.id ?? '');
    const selectedMotion = motions?.find(m => m.id === motionId)?.id;
    useEffect(() => {
        if (selectedMotion)
            onMotionChange?.(selectedMotion);
    }, [selectedMotion, onMotionChange]);
    useEffect(() => {
        if (playState.motionId)
            onMotionChange?.(playState.motionId);
    }, [playState.motionId, onMotionChange]);
    const [playError, setPlayError] = useState('');
    useEffect(() => {
        const player = new SdkPlayback(workspace, canvas.current!);
        playback.current = player;
        const unsubscribe = player.subscribe(() => setPlayState(player.status()));
        const off = workspace.subscribeChanges(({ kind }) => {
            if (kind !== 'replace')
                return;
            void player.control({ mode: 'stop' });
            setPlayError('');
            setMotionId(workspace.inspect().document.authoring?.motions?.[0]?.id ?? '');
        });
        return () => {
            off();
            unsubscribe();
            player.dispose();
            playback.current = null;
        };
    }, [workspace]);
    const control = (command: PlaybackCommand) => {
        setPlayError('');
        void playback.current?.control(command).catch((error) => setPlayError(String(error)));
    };
    const connection = useRef<RendererConnection | null>(null), generation = useRef(0);
    useEffect(() => () => {
        generation.current++;
        connection.current?.close();
    }, []);
    const disconnect = () => {
        generation.current++;
        connection.current?.close();
        connection.current = null;
        setBusy(false);
        setStatus(tr('Connection closed'));
        setEndpoint('');
        setToken('');
    };
    const credentialKey = useRef('');
    const resetEndpoint = () => {
        disconnect();
        if (credentialKey.current)
            localStorage.removeItem(credentialKey.current);
        setLaunchIdentity(undefined);
        setCopyStatus('');
    };
    const connect = async () => {
        disconnect();
        const gen = generation.current;
        setBusy(true);
        setStatus(tr('Connecting'));
        try {
            let base = new URL(url);
            if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password)
                throw new Error(tr('Server address required'));
            let resolvedWs = wsPath, resolvedForward = forwardPath;
            if (!manual) {
                const response = await fetch(relayConfigUrl(base, new URL(location.href)), {
                    signal: AbortSignal.timeout(5000),
                    cache: 'no-store',
                });
                if (!response.ok)
                    throw new Error(tr('Relay configuration unavailable'));
                const payload: unknown = await response.json().catch((error: unknown) => {
                    if (error instanceof SyntaxError)
                        throw new Error(tr('Invalid relay configuration'));
                    throw error;
                });
                let config: RelayConfiguration;
                try {
                    config = parseRelayConfiguration(payload);
                }
                catch {
                    throw new Error(tr('Invalid relay configuration'));
                }
                if (config.relay !== undefined) {
                    try {
                        base = resolveRelayBase(base, config);
                    }
                    catch {
                        throw new Error(tr('Invalid relay configuration'));
                    }
                    if (gen !== generation.current)
                        return;
                    setUrl(base.origin);
                }
                resolvedWs = config.wsEndpoint;
                resolvedForward = config.forwardPrefix;
                if (gen !== generation.current)
                    return;
                setWsPath(resolvedWs);
                setForwardPath(resolvedForward);
            }
            const ws = new URL(resolvedWs, base), forward = new URL(resolvedForward, base);
            if (ws.origin !== base.origin || forward.origin !== base.origin)
                throw new Error(tr('Relay origin mismatch'));
            ws.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:';
            const storageKey = `browser-editor-relay:${ws.href}`, handler = createMcpHandler(workspace, renderModelPreview, capture, session, async (args) => {
                if (!playback.current)
                    throw new Error('Playback not mounted');
                return playback.current.control(args as PlaybackCommand);
            });
            if (gen !== generation.current)
                return;
            credentialKey.current = storageKey;
            if (launchIdentity && (!launchIdentity.authorization || !launchIdentity.uuid))
                throw new Error('Incomplete launch identity');
            if (launchIdentity)
                ws.searchParams.set('session', launchIdentity.uuid!);
            const result = await connectRenderer({
                url: ws.href,
                authorization: launchIdentity?.authorization ?? localStorage.getItem(storageKey) ?? undefined,
                onCredentials: (credentials) => {
                    if (gen === generation.current) {
                        localStorage.setItem(storageKey, credentials.authorization);
                        setToken(credentials.authorization);
                    }
                },
                onClose: () => {
                    if (gen === generation.current) {
                        connection.current = null;
                        setStatus(tr('Connection lost'));
                        setBusy(false);
                    }
                },
                handler: async ({ metadata, body, signal }) => {
                    const method = metadata.method;
                    const init: RequestInit & {
                        duplex?: string;
                    } = {
                        method,
                        headers: metadata.headers,
                        signal,
                    };
                    if (method !== 'GET' && method !== 'HEAD') {
                        init.body = body;
                        init.duplex = 'half';
                    }
                    return handler(new Request(new URL(metadata.relativePath + (metadata.rawQuery ? '?' + metadata.rawQuery : ''), 'https://browser.invalid'), init));
                },
            });
            if (gen !== generation.current) {
                result.close();
                return;
            }
            if (launchIdentity && result.uuid !== launchIdentity.uuid) {
                result.close();
                throw new Error('Launch identity mismatch');
            }
            connection.current = result;
            setToken(result.authorization);
            setEndpoint(forward.href.replace(/\/$/, '') + '/mcp');
            setStatus(tr('Connected'));
        }
        catch (error) {
            if (gen === generation.current)
                setStatus(String(error));
        }
        finally {
            if (gen === generation.current)
                setBusy(false);
        }
    };
    const autoStarted = useRef(false);
    useEffect(() => {
        if (launchIdentity && session && !autoStarted.current) {
            autoStarted.current = true;
            void connect();
        }
    });
    return (<section className="playback-workspace">
      {portal}
      <div className="playback-heading">
        <span>{tr('Animation preview and export')}</span>
        <InfoTip text={tr('Playback help')}/>
        <RenderVideoExport workspace={workspace} motionId={motionId}/>
      </div>
      <fieldset className="playback-stage">
        <legend className="visually-hidden">{tr('Continuous preview')}</legend>
        <div className="preview-surface" data-playing={!session?.isPreviewingPose() &&
            (playState.phase === 'playing' || playState.phase === 'paused')}>
          {children}
          <canvas ref={canvas} width={512} height={512} aria-label={tr('Animation preview canvas')} style={{ width: '100%', maxWidth: 512 }}/>
        </div>
        <div className="playback-transport">
          <label>
            {tr('Motion')}
            <input aria-label={tr('Motion ID')} value={motionId} onChange={(e) => setMotionId(e.target.value)} list="saved-motions"/>
          </label>
          <datalist id="saved-motions">
            {motions?.map((m) => (<option key={m.id} value={m.id}>
                {m.name}
              </option>))}
          </datalist>
          <button onClick={() => control({ mode: 'play', motionId })}>{tr('Play')}</button>
          <button onClick={() => control({ mode: 'pause' })}>{tr('Pause')}</button>
          <button onClick={() => control({ mode: 'resume' })}>{tr('Resume')}</button>
          <button onClick={() => control({ mode: 'stop' })}>{tr('Stop')}</button>
          <label>
            {tr('Loop')}
            <input type="checkbox" checked={playState.loop} onChange={(e) => control({ mode: 'loop', loop: e.target.checked })}/>
          </label>
          <label>
            {tr('Playback position')}
            <input aria-label={tr('Playback seek')} type="range" min={0} max={playState.duration} step={0.01} value={playState.time} onChange={(e) => control({ mode: 'seek', time: Number(e.target.value) })}/>
          </label>
          <output aria-label={tr('Playback status')}>
            {playState.phase} {playState.time.toFixed(2)} / {playState.duration.toFixed(2)}
          </output>
        </div>
        {(playError || playState.error) && <p role="alert">{playError || playState.error}</p>}
      </fieldset>
      <div className="connection-note">
        <InfoTip text={tr('Relay security help')}/>
      </div>
      {connectionHost &&
            createPortal(<section className="playback-connection" aria-label={tr('MCP connection')}>
            <h2>{tr('MCP connection')}</h2>
            <label>
              {tr('Relay address')}{' '}
              <input aria-label={tr('Relay address')} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://relay.example"/>
            </label>
            <label>
              <input type="checkbox" checked={manual} onChange={(e) => setManual(e.target.checked)}/>
              {tr('Manual paths')}
            </label>
            <label>
              {tr('WebSocket path')}{' '}
              <input disabled={!manual} aria-label={tr('WebSocket path')} value={wsPath} onChange={(e) => setWsPath(e.target.value)}/>
            </label>
            <label>
              {tr('Forward prefix')}{' '}
              <input disabled={!manual} aria-label={tr('Forward prefix')} value={forwardPath} onChange={(e) => setForwardPath(e.target.value)}/>
            </label>
            <button disabled={busy} onClick={() => void connect()}>
              {tr('Connect MCP')}
            </button>
            <button onClick={disconnect}>{tr('Disconnect MCP')}</button>
            <button onClick={resetEndpoint}>{tr('Reset MCP endpoint')}</button>
            <p role="status" aria-label={tr('MCP status')}>
              {status}
            </p>
            {endpoint && (<>
                <output aria-label="MCP endpoint">{endpoint}</output>
                <label>
                  {tr('MCP configuration')}
                  <textarea readOnly aria-label={tr('MCP configuration')} rows={7} value={JSON.stringify({ url: endpoint, headers: { Authorization: token } }, null, 2)}/>
                </label>
                <button onClick={async () => {
                        try {
                            await navigator.clipboard.writeText(JSON.stringify({ url: endpoint, headers: { Authorization: token } }, null, 2));
                            setCopyStatus(tr('Copied'));
                        }
                        catch {
                            setCopyStatus(tr('Copy failed; select the configuration manually'));
                        }
                    }}>
                  {tr('Copy MCP configuration')}
                </button>
                <output role="status">{copyStatus}</output>
                <details>
                  <summary>{tr('Show credentials')}</summary>
                  <code aria-label="MCP authorization">{token}</code>
                </details>
              </>)}
          </section>, connectionHost)}
    </section>);
}
