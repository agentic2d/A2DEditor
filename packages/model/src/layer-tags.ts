const known = new Set('hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right'.split(' '));
export function normalizeLayerTags(value: unknown): string[] {
    if (!Array.isArray(value) || value.some((v) => typeof v !== 'string'))
        throw new RangeError('Expected tag strings');
    const tags = [
        ...new Set((value as string[]).map((v) => (() => {
            const text = v.normalize('NFKC').trim().replace(/\s+/g, ' ');
            return known.has(text.toLowerCase()) ? text.toLowerCase() : text;
        })())),
    ];
    if (tags.some((v) => !v || v.length > 48 || /[,\p{Cc}]/u.test(v)))
        throw new RangeError('Invalid layer tags');
    return tags;
}
export function validateLayerTags(value: unknown): void {
    if (Array.isArray(value) && value.includes('left') && value.includes('right'))
        throw new RangeError('A layer is left or right, not both');
    if (JSON.stringify(normalizeLayerTags(value)) !== JSON.stringify(value))
        throw new RangeError('Layer tags must be normalized and unique');
}
const parts: [
    string,
    string[]
][] = [
    ['BACK_HAIR', ['hair', 'back']],
    ['FRONT_HAIR', ['hair', 'front']],
    ['HEADWEAR', ['headwear']],
    ['FACE', ['face']],
    ['FACE_DETAIL', ['face', 'detail']],
    ['IRIDES', ['eye', 'iris']],
    ['EYEBROW', ['brow']],
    ['EYEWHITE', ['eye', 'white']],
    ['EYELASH', ['eye', 'lash']],
    ['EYE_CLOSE', ['eye', 'closed']],
    ['EYEWEAR', ['eyewear']],
    ['EARS', ['ear']],
    ['EARWEAR', ['ear', 'accessory']],
    ['NOSE', ['nose']],
    ['MOUTH', ['mouth']],
    ['MOUTH_OPEN', ['mouth', 'open']],
    ['MOUTH_CLOSE', ['mouth', 'closed']],
    ['TOOTH_T', ['teeth', 'upper']],
    ['TOOTH_B', ['teeth', 'lower']],
    ['TONGUE', ['tongue']],
    ['NECK', ['neck']],
    ['NECKWEAR', ['neck', 'accessory']],
    ['TOPWEAR', ['top']],
    ['HANDWEAR', ['arm']],
    ['BOTTOMWEAR', ['bottom']],
    ['LEGWEAR', ['leg']],
    ['FOOTWEAR', ['foot']],
    ['TAIL', ['tail']],
    ['WINGS', ['wings']],
    ['OBJECTS', ['object']],
];
export function resolveLayerTags(value: unknown) {
    const tags = normalizeLayerTags(value);
    const matches = parts.filter(([, words]) => words.every((word) => tags.includes(word)));
    const size = Math.max(0, ...matches.map(([, words]) => words.length));
    const candidates = matches.filter(([, words]) => words.length === size).map(([tag]) => tag);
    const side = tags.includes('left') && !tags.includes('right')
        ? 'LEFT'
        : tags.includes('right') && !tags.includes('left')
            ? 'RIGHT'
            : 'NONE';
    return {
        tag: candidates.length === 1 ? candidates[0] : 'UNKNOWN',
        side,
        candidates,
        ambiguous: candidates.length > 1,
        user: tags.filter((tag) => !known.has(tag)),
    };
}
export const layerParts = parts.map(([part]) => part);
