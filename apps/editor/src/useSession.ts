import { useEffect, useState } from 'react';
import { EditorSession, type EditorKernel } from '../../../packages/edit/src/index';
export function useSession(kernel: EditorKernel) {
    const [session, setSession] = useState<EditorSession | null>(null);
    const [state, setState] = useState(() => ({
        revision: 0,
        documentRevision: kernel.inspect().revision,
        selection: [] as readonly string[],
        parameters: {} as Readonly<Record<string, number>>,
        time: 0,
        tool: 'select',
        topology: null as import('../../../packages/edit/src/topology-ui').TopologySelection | null,
        vertex: null as {
            meshId: string;
            index: number;
        } | null,
        view: { zoom: 1, pan: [0, 0] as readonly [
                number,
                number
            ] },
        locked: false,
    }));
    useEffect(() => {
        const owned = new EditorSession(kernel);
        setSession(owned);
        setState(owned.inspect());
        const off = owned.subscribe(() => setState(owned.inspect()));
        return () => {
            off();
            owned.dispose();
        };
    }, [kernel]);
    return { session, state };
}
