import type { MotionConstraints } from '../../model/src/motion-constraints';
import type { EditorDocument } from '../../model/src/document';
import type { History } from './vertex';
import type { EditCommand, WorkspaceSnapshot, WorkspaceChange, WorkspaceHistoryNode, } from './workspace';
export interface EditorKernel {
    /** A view of this workspace whose commits enforce the project's AI rules. */
    forMcp(): EditorKernel;
    setMotionConstraints(rules: MotionConstraints): WorkspaceSnapshot;
    inspect(): WorkspaceSnapshot;
    subscribeChanges(listener: (change: WorkspaceChange) => void): () => void;
    historyUsage(): {
        nodes: number;
        bytes: number;
        maxNodes: number;
        maxBytes: number;
    };
    subscribe(listener: () => void): () => void;
    execute(expected: number, commands: readonly EditCommand[]): WorkspaceSnapshot;
    executeInput(expected: number, commands: readonly unknown[]): WorkspaceSnapshot;
    commitPrepared(expected: number, document: EditorDocument, label: string): WorkspaceSnapshot;
    undo(expected: number): WorkspaceSnapshot;
    redo(expected: number, branch?: string): WorkspaceSnapshot;
    compact(expected: number): WorkspaceSnapshot;
    history(): readonly WorkspaceHistoryNode[];
    checkpoint(expected: number, label?: string): WorkspaceSnapshot;
    restore(expected: number, nodeId: string): WorkspaceSnapshot;
    journal(): NonNullable<import('../../formats/src/workspace').Workspace['journal']>;
    linearHistory(): History<EditorDocument>;
    replace(expected: number, projectId: string, history: History<EditorDocument>, journal?: import('../../formats/src/workspace').Workspace['journal']): WorkspaceSnapshot;
}
