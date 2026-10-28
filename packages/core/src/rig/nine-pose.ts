import { extractHeadSpace, unionBounds, type AnatomyPart } from './anatomy';
import type { AnatomyBounds } from './head-coordinate-space';
const { abs, max, sign, tanh } = Math;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
export type FaceFeature = 'EYE' | 'IRIS' | 'BROW' | 'NOSE' | 'MOUTH' | 'EAR';
export class FaceBounds {
    constructor(public left: number, public top: number, public right: number, public bottom: number) { }
    get width() {
        return this.right - this.left;
    }
    get height() {
        return this.bottom - this.top;
    }
    get centerX() {
        return (this.left + this.right) / 2;
    }
    get centerY() {
        return (this.top + this.bottom) / 2;
    }
    static from(b: AnatomyBounds) {
        return new FaceBounds(b.left, b.top, b.right, b.bottom);
    }
}
const defaultTuning = {
    faceTurn: 11.2,
    faceTurnBase: 2.0,
    faceTilt: 6.2,
    faceLift: 1.8,
    faceArch: 4.0,
    faceCorner: 100.0,
    faceOutsideFollow: 1.8,
    yawEase: 32.0,
    pitchEase: 22.0,
    featurePlane: 5.0,
    headShellTurn: 0.9,
    headShellCrown: 0.4,
    headShellTilt: 0.8,
    faceContour: 1.8,
    faceLeanDown: 12.0,
    faceLeanUp: 8.0,
    displacementShift: 5.5,
    displacementNarrow: 15.0,
    displacementTilt: 5.0,
    displacementTwist: 3.0,
    eyeFarShrink: 8.5,
    eyeNearGrow: 1.2,
    eyeShift: 2.0,
    eyeTilt: 8.0,
    eyeLidCurve: 3.0,
    eyeTiltStretch: 7.0,
    irisShift: 5.5,
    irisKeepWidth: 5.0,
    irisTilt: 3.5,
    gazeX: 10.0,
    gazeY: 8.5,
    blinkDepth: 38.0,
    blinkCorner: 34.0,
    eyelashSquash: 88.0,
    irisJellyStretch: 11.0,
    irisJellySquash: 4.5,
    browLift: 12.0,
    browFarShrink: 10.5,
    browNearGrow: 1.8,
    browShift: 1.8,
    browTilt: 10.5,
    mouthSmile: 10.5,
    mouthSmileBase: 1.8,
    mouthFormWiden: 7.0,
    mouthClosedNarrow: 8.0,
    mouthSeam: 48.0,
    teethFade: 15.0,
    mouthShift: 5.8,
    mouthCornerLag: 8.5,
    mouthNearLag: 3.5,
    mouthTurnArch: 6.0,
    mouthTilt: 13.0,
    noseShift: 10.5,
    noseTilt: 10.0,
    earFade: 48.0,
    earFarShrink: 28.0,
    earShift: 3.5,
    frontHairTurn: 2.0,
    frontHairTilt: 0.6,
    frontHairPerspective: 10.0,
    backHairTurn: 1.8,
    frontHairSway: 12.0,
    frontHairCurl: 3.0,
    backHairSway: 10.0,
    backHairCurl: 2.5,
    hairRollHold: 80.0,
    turnDegrees: 12.0,
    armSwingDegrees: 4.0,
    hipShift: 2.5,
    turnFade: 0.5,
    sink: 3.5,
    rise: 1.2,
    kneesIn: 35.0,
    kneesInRest: 10.0,
    openShorten: 1.5,
    openWiden: 2.0,
    standStretch: 1.5,
    standNarrow: 1.5,
    leanDegrees: 28.0,
    leanBackDegrees: 12.0,
    pelvisShare: 30.0,
    headGrow: 15.0,
    chestGrow: 8.0,
    bodyShrink: 6.0,
    legShrink: 10.0,
    bodyZDegrees: 3.0,
    breathLift: 3.0,
    breathWiden: 2.5,
    torsoDepth: 70.0,
    turnCameraDistance: 3.0,
    leanCameraDistance: 9.0,
};
export class NinePoseFaceRig {
    static from(parts: readonly AnatomyPart[]) {
        const space = extractHeadSpace(parts);
        const visible = parts
            .filter((p) => (p.opaquePixels ?? 1) > 0)
            .map((p) => ({ ...p, bounds: space.boundsToAligned(p.bounds) }));
        const face = FaceBounds.from(space.boundsToAligned(unionBounds(parts.filter((p) => p.role === 'FACE'))));
        const bounds = (roles: string[]) => {
            const selected = visible.filter((p) => roles.includes(p.role));
            return selected.length ? FaceBounds.from(unionBounds(selected)) : undefined;
        };
        const eyeRoles = ['EYEWHITE', 'EYELASH', 'EYE_CLOSE'];
        const base = visible.filter((p) => eyeRoles.includes(p.role));
        const seeds = base.length ? base : visible.filter((p) => p.role === 'IRIDES');
        const eyes = [...new Set(seeds.map((p) => p.side))].map((side) => {
            const b = FaceBounds.from(unionBounds([
                ...seeds.filter((p) => p.side === side),
                ...visible.filter((p) => p.role === 'IRIDES' && p.side === side),
            ]));
            return new FaceBounds(b.left - 4, b.top - 4, b.right + 4, b.bottom + 4);
        });
        const eye = eyes.length
            ? FaceBounds.from(unionBounds(eyes.map((bounds) => ({ role: 'EYE', bounds }))))
            : undefined;
        const left = eyes
            .filter((e) => e.centerX < face.centerX)
            .sort((a, b) => a.centerX - b.centerX)[0];
        const right = eyes
            .filter((e) => e.centerX > face.centerX)
            .sort((a, b) => b.centerX - a.centerX)[0];
        const eyeCenterX = left && right ? (left.centerX + right.centerX) / 2 : (eye?.centerX ?? face.centerX);
        const eyeLineY = eye?.centerY ?? face.top + face.height * 0.38;
        const nose = bounds(['NOSE']);
        const mouth = bounds(['MOUTH', 'TOOTH_T', 'TOOTH_B', 'TONGUE']);
        const mouthLineY = mouth?.centerY ?? face.top + face.height * 0.7;
        const noseLineY = nose?.centerY ?? eyeLineY + (mouthLineY - eyeLineY) * 0.52;
        const centerX = clamp(nose
            ? eyeCenterX * 0.72 + nose.centerX * 0.28
            : mouth
                ? eyeCenterX * 0.82 + mouth.centerX * 0.18
                : eyeCenterX, face.left + face.width * 0.3, face.right - face.width * 0.3);
        const centerY = clamp(eyeLineY + (mouthLineY - eyeLineY) * 0.38, face.top + face.height * 0.3, face.top + face.height * 0.58);
        return new NinePoseFaceRig(face, centerX, centerY, max(1, centerX - face.left, face.right - centerX), max(1, centerY - face.top, face.bottom - centerY), eyeLineY, noseLineY, mouthLineY, mouth ? centerX * 0.68 + mouth.centerX * 0.32 : centerX, face.bottom);
    }
    readonly tuning = defaultTuning;
    constructor(public face: FaceBounds, public centerX: number, public centerY: number, public radiusX: number, public radiusY: number, public eyeLineY: number, public noseLineY: number, public mouthLineY: number, public chinX: number, public chinY: number) { }
    surfacePoint(canvasX: number, canvasY: number, angleX: number, angleY: number, strength: number): [
        number,
        number
    ] {
        if (angleX == 0 && angleY == 0)
            return [canvasX, canvasY];
        const yaw = this.artisticYaw(angleX, strength);
        const pitch = this.artisticPitch(angleY, strength);
        const absYaw = abs(yaw);
        const direction = yaw == 0 ? 0 : sign(yaw);
        const x = (canvasX - this.centerX) / this.radiusX;
        const y = (canvasY - this.centerY) / this.radiusY;
        const surfaceX = clamp(x, -1, 1);
        const surfaceY = clamp(y, -1.2, 1.2);
        const orientedX = surfaceX * direction;
        const lowerFace = clamp((y + 0.15) / 1.15, 0, 1);
        const horizontalArch = Math.pow(max(0, 1 - surfaceX * surfaceX), 1.3);
        const verticalArch = max(0, 1 - surfaceY * 0.72 * (surfaceY * 0.72));
        const rollCurve = (this.tuning.faceTurnBase + this.perspectiveRollProfile(orientedX) * this.tuning.faceTurn) /
            100;
        let shiftX = yaw * this.radiusX * rollCurve * (0.9 + verticalArch * 0.1);
        let shiftY = (-pitch * this.radiusY * this.tuning.faceLift) / 100;
        shiftY +=
            ((pitch * surfaceY * this.radiusY * this.tuning.faceTilt) / 100) *
                (0.78 + horizontalArch * 0.22);
        shiftY += (-pitch * horizontalArch * this.radiusY * this.tuning.faceArch) / 100;
        const interaction = (yaw * pitch * this.tuning.faceCorner) / 100;
        shiftX += interaction * this.radiusX * horizontalArch * (0.012 + lowerFace * 0.018);
        shiftY += interaction * this.radiusY * surfaceX * horizontalArch * 0.028;
        shiftY +=
            ((-absYaw * pitch * this.tuning.faceCorner) / 100) *
                this.radiusY *
                horizontalArch *
                (0.007 + lowerFace * 0.008);
        const outsideX = max(0, abs(x) - 1);
        const outsideY = max(0, abs(y) - 1);
        const surfaceInfluence = clamp(1 - outsideX * 0.62 - outsideY * 0.38, 0.24, 1);
        const rigidX = (yaw * this.radiusX * this.tuning.faceOutsideFollow) / 100;
        const rigidY = (-pitch * this.radiusY * this.tuning.faceOutsideFollow) / 100;
        shiftX = shiftX * surfaceInfluence + rigidX * (1 - surfaceInfluence);
        shiftY = shiftY * surfaceInfluence + rigidY * (1 - surfaceInfluence);
        return [canvasX + shiftX, canvasY + shiftY];
    }
    featureOffset(feature: FaceFeature, region: FaceBounds, u: number, v: number, angleX: number, angleY: number, strength: number): [
        number,
        number
    ] {
        if (angleX == 0 && angleY == 0)
            return [0, 0];
        const yaw = this.artisticYaw(angleX, strength);
        const pitch = this.artisticPitch(angleY, strength);
        const absYaw = abs(yaw);
        const direction = yaw == 0 ? 0 : sign(yaw);
        const pointX = region.left + u * region.width;
        const sideSign = pointX < this.centerX - this.radiusX * 0.025
            ? -1
            : pointX > this.centerX + this.radiusX * 0.025
                ? 1
                : region.centerX < this.centerX
                    ? -1
                    : 1;
        const farSide = direction != 0 && sideSign * direction > 0;
        const centeredU = (u - 0.5) * 2;
        const arch = max(0, 1 - centeredU * centeredU);
        const perspectiveSlope = (yaw * pitch * this.tuning.featurePlane) / 100;
        switch (feature) {
            case 'EYE': {
                const yawShape = Math.pow(absYaw, 1.35);
                const widthScale = farSide
                    ? 1 - (this.tuning.eyeFarShrink / 100) * yawShape
                    : 1 + (this.tuning.eyeNearGrow / 100) * yawShape;
                const dx = (direction * absYaw * this.radiusX * this.tuning.eyeShift) / 100 +
                    (u - 0.5) * region.width * (widthScale - 1);
                let dy = perspectiveSlope * (pointX + dx - this.centerX);
                dy +=
                    (-pitch * region.height * (this.tuning.eyeTilt + arch * this.tuning.eyeLidCurve)) / 100;
                dy += (pitch * (v - 0.5) * region.height * this.tuning.eyeTiltStretch) / 100;
                return [dx, dy];
            }
            case 'IRIS': {
                const compensationScale = ((farSide ? this.tuning.irisKeepWidth : this.tuning.irisKeepWidth / 5) / 100) * absYaw;
                const dx = (u - 0.5) * region.width * compensationScale -
                    (direction * region.width * absYaw * this.tuning.irisShift) / 100;
                const dy = (-pitch * region.height * this.tuning.irisTilt) / 100;
                return [dx, dy];
            }
            case 'BROW': {
                const scale = farSide
                    ? 1 - (absYaw * this.tuning.browFarShrink) / 100
                    : 1 + (absYaw * this.tuning.browNearGrow) / 100;
                const dx = (direction * absYaw * this.radiusX * this.tuning.browShift) / 100 +
                    (u - 0.5) * region.width * (scale - 1);
                let dy = perspectiveSlope * (pointX + dx - this.centerX);
                dy += -pitch * region.height * (this.tuning.browTilt / 100 - arch * 0.025);
                return [dx, dy];
            }
            case 'NOSE': {
                const depthByLatitude = 0.58 + v * 0.52;
                let dx = ((direction * absYaw * this.radiusX * this.tuning.noseShift) / 100) * depthByLatitude;
                dx += direction * absYaw * region.width * arch * (v - 0.28) * 0.055;
                let dy = -pitch * region.height * (this.tuning.noseTilt / 100 + v * 0.19);
                dy += absYaw * absYaw * region.height * arch * 0.045;
                dx += yaw * pitch * this.radiusX * (0.018 + v * 0.014);
                dy += -absYaw * pitch * region.height * v * 0.055;
                return [dx, dy];
            }
            case 'MOUTH': {
                const orientedU = centeredU * direction;
                const farWeight = clamp((orientedU + 1) * 0.5, 0, 1);
                const cornerLag = (Math.pow(abs(centeredU), 1.35) *
                    (this.tuning.mouthNearLag +
                        farWeight * (this.tuning.mouthCornerLag - this.tuning.mouthNearLag))) /
                    100;
                let dx = (direction * absYaw * this.radiusX * this.tuning.mouthShift) / 100 -
                    direction * absYaw * region.width * cornerLag;
                dx += yaw * pitch * region.width * (0.028 + centeredU * 0.018);
                let dy = perspectiveSlope * (pointX + dx - this.centerX);
                dy += (arch * region.height * absYaw * this.tuning.mouthTurnArch) / 100;
                dy += -pitch * region.height * (this.tuning.mouthTilt / 100 + v * 0.12);
                dy += -absYaw * pitch * arch * region.height * 0.075;
                return [dx, dy];
            }
            case 'EAR': {
                const scale = farSide ? 1 - (absYaw * this.tuning.earFarShrink) / 100 : 1 + absYaw * 0.025;
                const dx = (-direction * absYaw * this.radiusX * this.tuning.earShift) / 100 +
                    (u - 0.5) * region.width * (scale - 1);
                const dy = -pitch * region.height * 0.055 + yaw * pitch * centeredU * region.height * 0.022;
                return [dx, dy];
            }
        }
    }
    earOpacity(region: FaceBounds, angleX: number, strength: number): number {
        const yaw = this.artisticYaw(angleX, strength);
        if (yaw == 0 || abs(region.centerX - this.centerX) < this.radiusX * 0.08)
            return 1;
        const farSide = sign(region.centerX - this.centerX) * sign(yaw) > 0;
        return farSide ? clamp(1 - (abs(yaw) * this.tuning.earFade) / 100, 0, 1) : 1;
    }
    private artisticYaw(angleX: number, strength: number): number {
        return clamp(tanh(angleX / this.tuning.yawEase) * clamp(strength, 0, 4), -4.6, 4.6);
    }
    private artisticPitch(angleY: number, strength: number): number {
        return clamp(tanh(angleY / this.tuning.pitchEase) * clamp(strength, 0, 4), -4.4, 4.4);
    }
    private perspectiveRollProfile(orientedX: number): number {
        const x = clamp(orientedX, -1, 1);
        const nearPlateau = -0.72;
        const farFall = 0.08;
        return x < nearPlateau
            ? this.smoothStep((x + 1) / (nearPlateau + 1))
            : x <= farFall
                ? 1
                : 1 - this.smoothStep((x - farFall) / (1 - farFall));
    }
    private smoothStep(value: number): number {
        const t = clamp(value, 0, 1);
        return t * t * (3 - 2 * t);
    }
}
