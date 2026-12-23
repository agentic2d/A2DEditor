import { strokePreview, type BrushJob } from './brush-preview';
import type { EditorDocument } from '../../../packages/model/src/document';
let preview: ReturnType<typeof strokePreview>;
self.onmessage = ({ data }: MessageEvent<BrushJob & {
    source?: EditorDocument;
}>) => {
    if (data.source)
        preview = strokePreview(data.source);
    self.postMessage(preview(data));
};
