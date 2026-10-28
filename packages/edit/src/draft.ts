import type { EditorKernel } from './kernel';
import type { EditorDocument } from '../../model/src/document';
import { validateDocument } from '../../model/src/document';
import type { EditCommand } from './commands/types';
import { applyCommand } from './commands/registry';
export class EditDraft {
    private base;
    private commands: readonly EditCommand[] = [];
    private closed = false;
    constructor(private kernel: EditorKernel) {
        this.base = kernel.inspect();
    }
    update(commands: readonly EditCommand[]): EditorDocument {
        this.check();
        if (!commands.length || commands.length > 100)
            throw new RangeError('Invalid draft batch');
        const owned = structuredClone(commands);
        let document = structuredClone(this.base.document);
        for (const command of owned)
            document = applyCommand(document, command);
        validateDocument(document);
        this.commands = owned;
        return document;
    }
    private check() {
        if (this.closed)
            throw new Error('Draft closed');
        if (this.kernel.inspect().revision !== this.base.revision)
            throw new Error('Draft invalidated by document change');
    }
    commit() {
        this.check();
        const result = this.kernel.execute(this.base.revision, this.commands);
        this.closed = true;
        return result;
    }
    cancel() {
        this.closed = true;
        this.commands = [];
    }
}
