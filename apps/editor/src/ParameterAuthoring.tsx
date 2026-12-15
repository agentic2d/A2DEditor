import { tr } from './i18n';
import { useState } from 'react';
import type { EditorKernel } from '../../../packages/edit/src/kernel';
export function ParameterAuthoring({ kernel }: {
    kernel: EditorKernel;
}) {
    const [id, setId] = useState(''), [min, setMin] = useState(-1), [max, setMax] = useState(1), [value, setValue] = useState(0), [error, setError] = useState('');
    return (<details className="parameter-authoring">
      <summary>{tr('New driver parameter')}</summary>
      <fieldset aria-label={tr('Create driver parameter')}>
        <label>
          {tr('New driver parameter ID')}
          <input value={id} onChange={(event) => setId(event.target.value)}/>
        </label>
        {([
            ['New driver parameter minimum', min, setMin],
            ['New driver parameter maximum', max, setMax],
            ['New driver parameter default', value, setValue],
        ] as const).map(([label, value, setValue]) => (<label key={label}>
            {tr(label)}
            <input type="number" step="any" value={value} onChange={(event) => setValue(Number(event.target.value))}/>
          </label>))}
        <button disabled={!id.trim()} onClick={() => {
            try {
                const snapshot = kernel.inspect();
                if (snapshot.document.parameters.some((p) => p.id === id))
                    throw new Error(tr('Parameter ID already exists'));
                kernel.execute(snapshot.revision, [
                    { type: 'parameter.put', parameter: { id, min, max, defaultValue: value } },
                ]);
                setId('');
                setError('');
            }
            catch (e) {
                setError(e instanceof Error && e.message === 'Invalid parameter range'
                    ? tr('Invalid parameter range')
                    : tr('Parameter creation failed', {
                        error: e instanceof Error ? e.message : String(e),
                    }));
            }
        }}>
          {tr('Create driver parameter')}
        </button>
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </details>);
}
