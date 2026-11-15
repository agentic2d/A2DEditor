export function brushTargetHash(id: string) {
    let hash = 0;
    for (let i = 0; i < id.length; i++)
        hash = (Math.imul(hash, 31) + id.charCodeAt(i)) | 0;
    return hash;
}
export function brushPointSeed(id: string, index: number) {
    return (Math.imul(brushTargetHash(id), 31) + index) | 0;
}
