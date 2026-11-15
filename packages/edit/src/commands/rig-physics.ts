import type { CommandDefinition } from '../native-form-tool';
import type { EditCommand } from './types';
import { exact, object, schema } from './schema';
import { validateRigPhysics, type RigPhysics } from '../../../model/src/rig-physics';
export const rigPhysicsCommands: readonly CommandDefinition<EditCommand>[] = [
    {
        type: 'rig_physics.put',
        schema: schema({ type: { const: 'rig_physics.put' }, physics: { type: 'object' } }),
        parse(v) {
            exact(v, ['type', 'physics']);
            if (!object(v.physics))
                throw new RangeError('Expected physics configuration');
            return {
                type: 'rig_physics.put',
                physics: structuredClone(v.physics) as unknown as RigPhysics,
            };
        },
        apply(doc, command) {
            if (command.type !== 'rig_physics.put')
                throw new RangeError('Command mismatch');
            const next = { ...doc, rigPhysics: structuredClone(command.physics) };
            validateRigPhysics(next);
            return next;
        },
    },
];
