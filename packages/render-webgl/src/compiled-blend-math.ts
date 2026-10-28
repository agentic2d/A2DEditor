export const KOTLIN_COLOR_MODES = [
    'Normal',
    'AdditivePremultiplied',
    'MultiplyPremultiplied',
    'Additive',
    'AdditiveGlow',
    'Darken',
    'Multiply',
    'ColorBurn',
    'LinearBurn',
    'Lighten',
    'Screen',
    'ColorDodge',
    'Overlay',
    'SoftLight',
    'HardLight',
    'LinearLight',
    'Hue',
    'Color',
] as const;
export const KOTLIN_ALPHA_MODES = ['Over', 'Atop', 'Out', 'Conjoint', 'Disjoint'] as const;
const coerceIn = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
function noWhenBranchMatchedException(): never {
    throw new RangeError('Unknown Kotlin blend mode');
}
export function compositeReference(srcPremul: Float32Array, dstPremul: Float32Array, blendMode: number, alphaBlendMode: number): Float32Array {
    var sourceAlpha = srcPremul[3]!;
    var destinationAlpha = dstPremul[3]!;
    if ((alphaBlendMode === 0 && blendMode <= 2) || blendMode === 1 || blendMode === 2) {
        var tmp;
        switch (blendMode) {
            case 0:
                tmp = new Float32Array([
                    srcPremul[0]! + dstPremul[0]! * (1.0 - sourceAlpha),
                    srcPremul[1]! + dstPremul[1]! * (1.0 - sourceAlpha),
                    srcPremul[2]! + dstPremul[2]! * (1.0 - sourceAlpha),
                    sourceAlpha + destinationAlpha * (1.0 - sourceAlpha),
                ]);
                break;
            case 1:
                tmp = new Float32Array([
                    srcPremul[0]! + dstPremul[0]!,
                    srcPremul[1]! + dstPremul[1]!,
                    srcPremul[2]! + dstPremul[2]!,
                    destinationAlpha,
                ]);
                break;
            default:
                tmp = new Float32Array([
                    srcPremul[0]! * dstPremul[0]! + dstPremul[0]! * (1.0 - sourceAlpha),
                    srcPremul[1]! * dstPremul[1]! + dstPremul[1]! * (1.0 - sourceAlpha),
                    srcPremul[2]! * dstPremul[2]! + dstPremul[2]! * (1.0 - sourceAlpha),
                    destinationAlpha,
                ]);
                break;
        }
        var out = tmp;
        var tmp_0 = 0;
        var tmp_1 = new Float32Array(4);
        while (tmp_0 < 4) {
            var tmp_2 = tmp_0;
            tmp_1[tmp_2] = coerceIn(out[tmp_2]!, 0.0, 1.0);
            tmp_0 = (tmp_0 + 1) | 0;
        }
        return tmp_1;
    }
    var sourceColor = unpremultiply(srcPremul);
    var destinationColor = unpremultiply(dstPremul);
    var blended = blendColor(blendMode, destinationColor, sourceColor);
    var tmp_3;
    switch (alphaBlendMode) {
        case 3:
            tmp_3 = Math.min(sourceAlpha, destinationAlpha);
            break;
        case 4:
            var a = sourceAlpha + destinationAlpha - 1.0;
            tmp_3 = Math.max(a, 0.0);
            break;
        default:
            tmp_3 = sourceAlpha * destinationAlpha;
            break;
    }
    var overlap = tmp_3;
    var blendWeight = sourceAlpha > 0.0 ? overlap / sourceAlpha : 0.0;
    var tmp_4 = 0;
    var tmp_5 = new Float32Array(3);
    while (tmp_4 < 3) {
        var tmp_6 = tmp_4;
        tmp_5[tmp_6] = (1.0 - blendWeight) * sourceColor[tmp_6]! + blendWeight * blended[tmp_6]!;
        tmp_4 = (tmp_4 + 1) | 0;
    }
    var mixed = tmp_5;
    var sourceFactor;
    var destinationFactor;
    switch (alphaBlendMode) {
        case 0:
            sourceFactor = 1.0;
            destinationFactor = 1.0 - sourceAlpha;
            break;
        case 1:
            sourceFactor = destinationAlpha;
            destinationFactor = 1.0 - sourceAlpha;
            break;
        case 2:
            sourceFactor = 0.0;
            destinationFactor = 1.0 - sourceAlpha;
            break;
        case 3:
            sourceFactor = 1.0;
            destinationFactor =
                destinationAlpha <= 0.0 || sourceAlpha >= destinationAlpha
                    ? 0.0
                    : 1.0 - sourceAlpha / destinationAlpha;
            break;
        case 4:
            sourceFactor = 1.0;
            var tmp_7;
            if (destinationAlpha <= 0.0) {
                tmp_7 = 0.0;
            }
            else {
                var b = (1.0 - sourceAlpha) / destinationAlpha;
                tmp_7 = Math.min(1.0, b);
            }
            destinationFactor = tmp_7;
            break;
        default:
            noWhenBranchMatchedException();
            break;
    }
    var outAlpha = sourceAlpha * sourceFactor + destinationAlpha * destinationFactor;
    return new Float32Array([
        coerceIn(sourceAlpha * sourceFactor * mixed[0]! +
            destinationAlpha * destinationFactor * destinationColor[0]!, 0.0, 1.0),
        coerceIn(sourceAlpha * sourceFactor * mixed[1]! +
            destinationAlpha * destinationFactor * destinationColor[1]!, 0.0, 1.0),
        coerceIn(sourceAlpha * sourceFactor * mixed[2]! +
            destinationAlpha * destinationFactor * destinationColor[2]!, 0.0, 1.0),
        coerceIn(outAlpha, 0.0, 1.0),
    ]);
}
function unpremultiply(premul: Float32Array): Float32Array {
    var alpha = premul[3]!;
    if (alpha <= 0.0) {
        return new Float32Array([0.0, 0.0, 0.0]);
    }
    return new Float32Array([
        coerceIn(premul[0]! / alpha, 0.0, 1.0),
        coerceIn(premul[1]! / alpha, 0.0, 1.0),
        coerceIn(premul[2]! / alpha, 0.0, 1.0),
    ]);
}
export function blendColor(blendMode: number, backdrop: Float32Array, source: Float32Array): Float32Array {
    var tmp;
    switch (blendMode) {
        case 0:
            tmp = source.slice();
            break;
        case 1:
        case 3:
        case 4:
            var tmp_0 = 0;
            var tmp_1 = new Float32Array(3);
            while (tmp_0 < 3) {
                var tmp_2 = tmp_0;
                var b = backdrop[tmp_2]! + source[tmp_2]!;
                tmp_1[tmp_2] = Math.min(1.0, b);
                tmp_0 = (tmp_0 + 1) | 0;
            }
            tmp = tmp_1;
            break;
        case 2:
        case 6:
            var tmp_3 = 0;
            var tmp_4 = new Float32Array(3);
            while (tmp_3 < 3) {
                var tmp_5 = tmp_3;
                tmp_4[tmp_5] = backdrop[tmp_5]! * source[tmp_5]!;
                tmp_3 = (tmp_3 + 1) | 0;
            }
            tmp = tmp_4;
            break;
        case 5:
            var tmp_6 = 0;
            var tmp_7 = new Float32Array(3);
            while (tmp_6 < 3) {
                var tmp_8 = tmp_6;
                var tmp0 = backdrop[tmp_8]!;
                var b_0 = source[tmp_8]!;
                tmp_7[tmp_8] = Math.min(tmp0, b_0);
                tmp_6 = (tmp_6 + 1) | 0;
            }
            tmp = tmp_7;
            break;
        case 9:
            var tmp_9 = 0;
            var tmp_10 = new Float32Array(3);
            while (tmp_9 < 3) {
                var tmp_11 = tmp_9;
                var tmp0_0 = backdrop[tmp_11]!;
                var b_1 = source[tmp_11]!;
                tmp_10[tmp_11] = Math.max(tmp0_0, b_1);
                tmp_9 = (tmp_9 + 1) | 0;
            }
            tmp = tmp_10;
            break;
        case 10:
            var tmp_12 = 0;
            var tmp_13 = new Float32Array(3);
            while (tmp_12 < 3) {
                var tmp_14 = tmp_12;
                var tmp0_1 = backdrop[tmp_14]!;
                var sourceChannel = source[tmp_14]!;
                tmp_13[tmp_14] = tmp0_1 + sourceChannel - tmp0_1 * sourceChannel;
                tmp_12 = (tmp_12 + 1) | 0;
            }
            tmp = tmp_13;
            break;
        case 7:
            var tmp_15 = 0;
            var tmp_16 = new Float32Array(3);
            while (tmp_15 < 3) {
                var tmp_17 = tmp_15;
                var tmp0_2 = backdrop[tmp_17]!;
                var sourceChannel_0 = source[tmp_17]!;
                var tmp_18;
                if (tmp0_2 >= 1.0) {
                    tmp_18 = 1.0;
                }
                else if (sourceChannel_0 <= 0.0) {
                    tmp_18 = 0.0;
                }
                else {
                    var b_2 = (1.0 - tmp0_2) / sourceChannel_0;
                    tmp_18 = 1.0 - Math.min(1.0, b_2);
                }
                tmp_16[tmp_17] = tmp_18;
                tmp_15 = (tmp_15 + 1) | 0;
            }
            tmp = tmp_16;
            break;
        case 8:
            var tmp_19 = 0;
            var tmp_20 = new Float32Array(3);
            while (tmp_19 < 3) {
                var tmp_21 = tmp_19;
                var b_3 = backdrop[tmp_21]! + source[tmp_21]! - 1.0;
                tmp_20[tmp_21] = Math.max(0.0, b_3);
                tmp_19 = (tmp_19 + 1) | 0;
            }
            tmp = tmp_20;
            break;
        case 11:
            var tmp_22 = 0;
            var tmp_23 = new Float32Array(3);
            while (tmp_22 < 3) {
                var tmp_24 = tmp_22;
                var tmp0_3 = backdrop[tmp_24]!;
                var sourceChannel_1 = source[tmp_24]!;
                var tmp_25;
                if (tmp0_3 <= 0.0) {
                    tmp_25 = 0.0;
                }
                else if (sourceChannel_1 >= 1.0) {
                    tmp_25 = 1.0;
                }
                else {
                    var b_4 = tmp0_3 / (1.0 - sourceChannel_1);
                    tmp_25 = Math.min(1.0, b_4);
                }
                tmp_23[tmp_24] = tmp_25;
                tmp_22 = (tmp_22 + 1) | 0;
            }
            tmp = tmp_23;
            break;
        case 12:
            var tmp_26 = 0;
            var tmp_27 = new Float32Array(3);
            while (tmp_26 < 3) {
                var tmp_28 = tmp_26;
                var tmp0_4 = backdrop[tmp_28]!;
                var sourceChannel_2 = source[tmp_28]!;
                tmp_27[tmp_28] = hardLight(sourceChannel_2, tmp0_4);
                tmp_26 = (tmp_26 + 1) | 0;
            }
            tmp = tmp_27;
            break;
        case 14:
            var tmp_29 = 0;
            var tmp_30 = new Float32Array(3);
            while (tmp_29 < 3) {
                var tmp_31 = tmp_29;
                var tmp0_5 = backdrop[tmp_31]!;
                var sourceChannel_3 = source[tmp_31]!;
                tmp_30[tmp_31] = hardLight(tmp0_5, sourceChannel_3);
                tmp_29 = (tmp_29 + 1) | 0;
            }
            tmp = tmp_30;
            break;
        case 13:
            var tmp_32 = 0;
            var tmp_33 = new Float32Array(3);
            while (tmp_32 < 3) {
                var tmp_34 = tmp_32;
                var tmp0_6 = backdrop[tmp_34]!;
                var sourceChannel_4 = source[tmp_34]!;
                var tmp_35;
                if (sourceChannel_4 <= 0.5) {
                    tmp_35 = tmp0_6 - (1.0 - 2.0 * sourceChannel_4) * tmp0_6 * (1.0 - tmp0_6);
                }
                else {
                    tmp_35 = tmp0_6 + (2.0 * sourceChannel_4 - 1.0) * (softLightD(tmp0_6) - tmp0_6);
                }
                tmp_33[tmp_34] = tmp_35;
                tmp_32 = (tmp_32 + 1) | 0;
            }
            tmp = tmp_33;
            break;
        case 15:
            var tmp_36 = 0;
            var tmp_37 = new Float32Array(3);
            while (tmp_36 < 3) {
                var tmp_38 = tmp_36;
                var tmp0_7 = backdrop[tmp_38]!;
                var sourceChannel_5 = source[tmp_38]!;
                tmp_37[tmp_38] = coerceIn(tmp0_7 + 2.0 * sourceChannel_5 - 1.0, 0.0, 1.0);
                tmp_36 = (tmp_36 + 1) | 0;
            }
            tmp = tmp_37;
            break;
        case 16:
            tmp = setLuminosity(setSaturation(source, saturation(backdrop)), luminosity(backdrop));
            break;
        case 17:
            tmp = setLuminosity(source, luminosity(backdrop));
            break;
        default:
            noWhenBranchMatchedException();
            break;
    }
    return tmp;
}
function hardLight(base: number, selector: number): number {
    var tmp;
    if (selector <= 0.5) {
        tmp = 2.0 * selector * base;
    }
    else {
        var screened = base + (2.0 * selector - 1.0) - base * (2.0 * selector - 1.0);
        tmp = screened;
    }
    return tmp;
}
function softLightD(value: number): number {
    var tmp;
    if (value <= 0.25) {
        tmp = ((16.0 * value - 12.0) * value + 4.0) * value;
    }
    else {
        tmp = Math.sqrt(value);
    }
    return tmp;
}
function luminosity(color: Float32Array): number {
    return 0.3 * color[0]! + 0.59 * color[1]! + 0.11 * color[2]!;
}
function saturation(color: Float32Array): number {
    var tmp0 = color[0]!;
    var tmp0_0 = color[1]!;
    var b = color[2]!;
    var b_0 = Math.max(tmp0_0, b);
    var tmp = Math.max(tmp0, b_0);
    var tmp0_1 = color[0]!;
    var tmp0_2 = color[1]!;
    var b_1 = color[2]!;
    var b_2 = Math.min(tmp0_2, b_1);
    return tmp - Math.min(tmp0_1, b_2);
}
function clipColor(color: Float32Array): Float32Array {
    var lum = luminosity(color);
    var tmp0 = color[0]!;
    var tmp0_0 = color[1]!;
    var b = color[2]!;
    var b_0 = Math.min(tmp0_0, b);
    var minChannel = Math.min(tmp0, b_0);
    var tmp0_1 = color[0]!;
    var tmp0_2 = color[1]!;
    var b_1 = color[2]!;
    var b_2 = Math.max(tmp0_2, b_1);
    var maxChannel = Math.max(tmp0_1, b_2);
    var result = color;
    if (minChannel < 0.0) {
        var below = result;
        var tmp = 0;
        var tmp_0 = new Float32Array(3);
        while (tmp < 3) {
            var tmp_1 = tmp;
            tmp_0[tmp_1] = lum + ((below[tmp_1]! - lum) * lum) / (lum - minChannel);
            tmp = (tmp + 1) | 0;
        }
        result = tmp_0;
    }
    if (maxChannel > 1.0) {
        var above = result;
        var tmp_2 = 0;
        var tmp_3 = new Float32Array(3);
        while (tmp_2 < 3) {
            var tmp_4 = tmp_2;
            tmp_3[tmp_4] = lum + ((above[tmp_4]! - lum) * (1.0 - lum)) / (maxChannel - lum);
            tmp_2 = (tmp_2 + 1) | 0;
        }
        result = tmp_3;
    }
    return result;
}
function setLuminosity(color: Float32Array, lum: number): Float32Array {
    var delta = lum - luminosity(color);
    var tmp$ret$0 = new Float32Array([color[0]! + delta, color[1]! + delta, color[2]! + delta]);
    return clipColor(tmp$ret$0);
}
function setSaturation(color: Float32Array, sat: number): Float32Array {
    var result = new Float32Array(3);
    const indices = [0, 1, 2].sort((a, b) => color[a]! - color[b]!);
    var minIndex = indices[0]!, midIndex = indices[1]!, maxIndex = indices[2]!;
    if (color[maxIndex]! > color[minIndex]!) {
        result[midIndex] =
            ((color[midIndex]! - color[minIndex]!) * sat) / (color[maxIndex]! - color[minIndex]!);
        result[maxIndex] = sat;
    }
    return result;
}
export function compositeKotlin(source: Float32Array, destination: Float32Array, color: (typeof KOTLIN_COLOR_MODES)[number], alpha: (typeof KOTLIN_ALPHA_MODES)[number] = 'Over'): Float32Array {
    if (source.length !== 4 ||
        destination.length !== 4 ||
        [...source, ...destination].some((v) => !Number.isFinite(v)))
        throw new RangeError('Expected finite premultiplied RGBA');
    const c = KOTLIN_COLOR_MODES.indexOf(color), a = KOTLIN_ALPHA_MODES.indexOf(alpha);
    if (c < 0 || a < 0)
        throw new RangeError('Unknown blend mode');
    return compositeReference(source, destination, c, a);
}
