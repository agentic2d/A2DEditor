export const LEGACY_ARCHIVE_FORMAT = 'a2deditor';
export function isArchiveFormat(value: unknown): boolean {
    return value === LEGACY_ARCHIVE_FORMAT;
}
