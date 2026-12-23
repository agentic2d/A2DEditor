import type { Expression } from '../../model/src/expression';
export function standardExpressions(parameterIds: readonly string[]): Expression[] {
    const presets: [
        string,
        string,
        [
            string,
            'Add' | 'Multiply' | 'Overwrite',
            number
        ][]
    ][] = [
        [
            'smile',
            '微笑',
            [
                ['ParamMouthForm', 'Overwrite', 1],
                ['ParamEyeLOpen', 'Multiply', 0.75],
                ['ParamEyeROpen', 'Multiply', 0.75],
                ['ParamBrowLY', 'Add', 0.3],
                ['ParamBrowRY', 'Add', 0.3],
            ],
        ],
        [
            'sad',
            '悲伤',
            [
                ['ParamMouthForm', 'Overwrite', -0.8],
                ['ParamEyeLOpen', 'Multiply', 0.85],
                ['ParamEyeROpen', 'Multiply', 0.85],
                ['ParamBrowLY', 'Add', -0.5],
                ['ParamBrowRY', 'Add', -0.5],
            ],
        ],
        [
            'angry',
            '生气',
            [
                ['ParamMouthForm', 'Overwrite', -0.5],
                ['ParamEyeLOpen', 'Multiply', 0.9],
                ['ParamEyeROpen', 'Multiply', 0.9],
                ['ParamBrowLY', 'Add', -0.8],
                ['ParamBrowRY', 'Add', -0.8],
            ],
        ],
        [
            'surprised',
            '惊讶',
            [
                ['ParamEyeLOpen', 'Overwrite', 1],
                ['ParamEyeROpen', 'Overwrite', 1],
                ['ParamBrowLY', 'Add', 0.8],
                ['ParamBrowRY', 'Add', 0.8],
                ['ParamMouthOpenY', 'Overwrite', 0.6],
            ],
        ],
    ];
    return presets.flatMap(([id, name, values]) => {
        const parameters = values
            .filter(([id]) => parameterIds.includes(id))
            .map(([parameterId, blend, value]) => ({ parameterId, blend, value }));
        return parameters.length ? [{ id, name, fadeIn: 0.5, fadeOut: 0.5, parameters }] : [];
    });
}
