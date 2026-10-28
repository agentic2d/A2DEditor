import { useState } from 'react';
import type { EditorWorkspace } from '../../../packages/edit/src/workspace';
import { readMaterialFiles } from '../../../packages/edit/src/workspace-material-files';
export function MaterialFolder({ workspace }: {
    workspace: EditorWorkspace;
}) {
    const [error, setError] = useState('');
    return (<label>
      Import material folder (metadata only)
      <input type="file" multiple {...{ webkitdirectory: '' }} onChange={(event) => {
            try {
                const files = Array.from(event.currentTarget.files ?? []);
                const entries = readMaterialFiles(files);
                workspace.executeInput(workspace.inspect().revision, [
                    {
                        type: 'material.import',
                        paths: entries.map(({ file }) => file.webkitRelativePath || file.name),
                    },
                ]);
                setError('');
            }
            catch (cause) {
                setError(String(cause));
            }
            finally {
                event.currentTarget.value = '';
            }
        }}/>
      {error && <span role="alert">{error}</span>}
    </label>);
}
