import { validateSkeletonCalibration, type SkeletonCalibration, } from '../../../model/src/skeleton-calibration';
import type { CommandDefinition } from '../native-form-tool';
import type { EditCommand } from './types';
import { exact, schema } from './schema';
export const skeletonSettingsCommands: readonly CommandDefinition<EditCommand>[] = [
    {
        type: 'skeleton.calibration',
        schema: schema({
            type: { const: 'skeleton.calibration' },
            calibration: { anyOf: [{ type: 'object' }, { type: 'null' }] },
        }),
        parse(v) {
            exact(v, ['type', 'calibration']);
            if (v.calibration !== null)
                validateSkeletonCalibration(v.calibration as SkeletonCalibration);
            return {
                type: 'skeleton.calibration',
                calibration: structuredClone(v.calibration) as SkeletonCalibration | null,
            };
        },
        apply(doc, c) {
            if (c.type !== 'skeleton.calibration')
                throw new RangeError('Command mismatch');
            const authoring = {
                ...(doc.authoring ?? { canvas: { width: 512, height: 512 }, layers: [], bones: [] }),
            };
            if (c.calibration === null)
                delete authoring.skeletonCalibration;
            else {
                validateSkeletonCalibration(c.calibration);
                authoring.skeletonCalibration = structuredClone(c.calibration);
            }
            return { ...doc, authoring };
        },
    },
    {
        type: 'skeleton.enabled',
        schema: schema({ type: { const: 'skeleton.enabled' }, enabled: { type: 'boolean' } }),
        parse(v) {
            exact(v, ['type', 'enabled']);
            if (typeof v.enabled !== 'boolean')
                throw new RangeError('Expected enabled flag');
            return { type: 'skeleton.enabled', enabled: v.enabled };
        },
        apply(doc, c) {
            if (c.type !== 'skeleton.enabled' || !doc.authoring)
                throw new RangeError('Missing skeleton');
            return { ...doc, authoring: { ...doc.authoring, skeletonEnabled: c.enabled } };
        },
    },
];
