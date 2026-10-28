export const COLOR_MODES = [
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
export const ALPHA_MODES = ['Over', 'Atop', 'Out', 'Conjoint', 'Disjoint'] as const;
export interface PartComposite {
    color: (typeof COLOR_MODES)[number];
    alpha: (typeof ALPHA_MODES)[number];
    maskedBy?: readonly string[];
    invertMask?: boolean;
}
