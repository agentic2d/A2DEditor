import { bezierWarpCommands } from './bezier-warp';
import { hierarchyOrderCommands } from './hierarchy-order';
import { motionKeyCommands } from './motion-keys';
import { skeletonSettingsCommands } from './skeleton-settings';
import { rigPhysicsCommands } from './rig-physics';
import { swingComposeCommands } from './swing-compose';
import { swingAuthorCommands, swingBakeCommands, swingRegenerateCommands } from './swing-author';
import { rigGenerateCommands } from './rig-generate';
import { layerClassifyCommands } from './layer-classification';
import { layerTagCommands } from './layer-tags';
import { referenceCommands } from './references';
import { pathCommands } from './paths';
import { materialCommands } from './materials';
import { gestureCommands } from './gesture';
import { textureAssignCommands } from './texture-assign';
import { textureAdjustmentCommands } from './texture-adjust';
import { regenerationCommands } from '../regeneration-tool';
import { nativeGridCommands } from '../native-grid-tool';
import { morphCommands } from '../morph-tool';
import { nativeFormCommands } from '../native-form-tool';
import { nativeCascadeCommands } from './native-cascade';
import { deformationCommands } from './deformation';
import { simulationCommands } from './simulation';
import { paintCommands } from './paint';
import { geometryCommands } from './geometry';
import { expressionCommands } from './expression';
import { motionCommands } from './motion';
import { appearanceCommands } from './appearance';
import { rigCommands } from './rig';
export const definitions = [
    ...bezierWarpCommands,
    ...hierarchyOrderCommands,
    ...skeletonSettingsCommands,
    ...rigPhysicsCommands,
    ...swingComposeCommands,
    ...swingAuthorCommands,
    ...swingBakeCommands,
    ...swingRegenerateCommands,
    ...layerTagCommands,
    ...rigGenerateCommands,
    ...layerClassifyCommands,
    ...materialCommands,
    ...referenceCommands,
    ...pathCommands,
    ...regenerationCommands,
    ...morphCommands,
    ...nativeCascadeCommands,
    ...nativeFormCommands,
    ...nativeGridCommands,
    ...deformationCommands,
    ...simulationCommands,
    ...paintCommands,
    ...gestureCommands,
    ...textureAdjustmentCommands,
    ...textureAssignCommands,
    ...geometryCommands,
    ...expressionCommands,
    ...motionCommands,
    ...motionKeyCommands,
    ...appearanceCommands,
    ...rigCommands,
];
