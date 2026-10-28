export const playbackTool = {
    name: 'playback',
    description: 'Control continuous SDK playback in the frontend canvas without editing the model. play selects a saved motionId; seek pauses. status returns transient state, not frame images.',
    inputSchema: {
        type: 'object',
        additionalProperties: false,
        required: ['mode'],
        properties: {
            mode: { enum: ['play', 'pause', 'resume', 'stop', 'seek', 'loop', 'status'] },
            motionId: { type: 'string' },
            time: { type: 'number', minimum: 0 },
            loop: { type: 'boolean' },
        },
    },
};
