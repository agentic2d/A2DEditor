import type { EditCommand } from './commands/types';
export function humanoidTemplate(prefix: string, tail: boolean, wings: boolean): EditCommand[] {
    const commands: EditCommand[] = [];
    const add = (id: string, parent: string | null, head: readonly [
        number,
        number
    ], tip: readonly [
        number,
        number
    ], limit = 90) => {
        const boneId = `${prefix}${id}`, parameterId = `${boneId}.angle`;
        commands.push({
            type: 'parameter.put',
            parameter: { id: parameterId, min: -limit, max: limit, defaultValue: 0 },
        }, {
            type: 'bone.put',
            bone: {
                id: boneId,
                name: id,
                role: id
                    .replace(/^(left|right)_/, '')
                    .replace(/_[12]$/, '')
                    .toUpperCase(),
                side: id.startsWith('left_') ? 'LEFT' : id.startsWith('right_') ? 'RIGHT' : 'NONE',
                parentId: parent ? `${prefix}${parent}` : null,
                head,
                tail: tip,
                direction: 1,
                minAngle: -limit,
                maxAngle: limit,
                parameterId,
                drawableIds: [],
            },
        });
    };
    add('center', null, [0, -0.2], [0, 0]);
    add('upper_body', 'center', [0, 0], [0, 0.4], 30);
    add('lower_body', 'center', [0, 0], [0, -0.2], 30);
    add('head', 'upper_body', [0, 0.4], [0, 0.7], 45);
    for (const side of [-1, 1]) {
        const s = side < 0 ? 'left' : 'right';
        add(`${s}_arm`, 'upper_body', [side * 0.1, 0.35], [side * 0.4, 0.25]);
        add(`${s}_elbow`, `${s}_arm`, [side * 0.4, 0.25], [side * 0.65, 0.1]);
        add(`${s}_wrist`, `${s}_elbow`, [side * 0.65, 0.1], [side * 0.75, 0.05]);
        add(`${s}_leg`, 'lower_body', [side * 0.12, -0.2], [side * 0.15, -0.5]);
        add(`${s}_knee`, `${s}_leg`, [side * 0.15, -0.5], [side * 0.15, -0.8]);
        add(`${s}_ankle`, `${s}_knee`, [side * 0.15, -0.8], [side * 0.25, -0.85]);
        for (const kind of ['arm', 'leg']) {
            const ids = kind === 'arm'
                ? [`${s}_arm`, `${s}_elbow`, `${s}_wrist`]
                : [`${s}_leg`, `${s}_knee`, `${s}_ankle`];
            commands.push({
                type: 'chain.put',
                chain: {
                    id: `${prefix}${s}_${kind}_chain`,
                    name: `${s} ${kind}`,
                    boneIds: ids.map((id) => `${prefix}${id}`),
                    bend: side as 1 | -1,
                },
            });
        }
    }
    if (tail) {
        add('tail_1', 'lower_body', [0, -0.2], [0.3, -0.3]);
        add('tail_2', 'tail_1', [0.3, -0.3], [0.6, -0.35]);
    }
    if (wings)
        for (const side of [-1, 1]) {
            const s = side < 0 ? 'left' : 'right';
            add(`${s}_wing_1`, 'upper_body', [side * 0.1, 0.3], [side * 0.45, 0.5]);
            add(`${s}_wing_2`, `${s}_wing_1`, [side * 0.45, 0.5], [side * 0.8, 0.6]);
        }
    return commands;
}
