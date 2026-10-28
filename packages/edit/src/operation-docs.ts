import { object } from './commands/schema';
export function shortSchemaType(value: unknown, depth = 0): string {
    if (!object(value))
        return 'value';
    if ('const' in value)
        return JSON.stringify(value.const);
    if (typeof value.$ref === 'string')
        return value.$ref.split('/').at(-1)!;
    if (Array.isArray(value.enum)) {
        return value.enum.map((v) => JSON.stringify(v)).join(' | ');
    }
    const branches = value.oneOf ?? value.anyOf;
    if (Array.isArray(branches)) {
        if (depth > 2)
            return '…';
        return branches.map((branch) => shortSchemaType(branch, depth + 1)).join(' | ') || 'any';
    }
    if (value.type === 'array')
        return `array<${object(value.items) ? (depth > 2 ? '…' : shortSchemaType(value.items, depth + 1)) : 'any'}>`;
    const type = Array.isArray(value.type)
        ? value.type.join(' | ')
        : typeof value.type === 'string'
            ? value.type
            : Object.keys(value).length
                ? 'value'
                : 'any';
    if (type === 'number' || type === 'integer') {
        if (value.minimum !== undefined && value.maximum !== undefined)
            return `${type} ${value.minimum}…${value.maximum}`;
        if (value.minimum !== undefined)
            return `${type} ≥ ${value.minimum}`;
        if (value.maximum !== undefined)
            return `${type} ≤ ${value.maximum}`;
    }
    return type;
}
export function operationDocs(tools: readonly {
    name: string;
    description: string;
    inputSchema: unknown;
}[]) {
    return tools.map((tool) => {
        const schema = object(tool.inputSchema) ? tool.inputSchema : {};
        const properties: Record<string, unknown> = {};
        const branches = Array.isArray(schema.oneOf) ? schema.oneOf : [];
        for (const part of [schema, ...branches]) {
            if (!object(part) || !object(part.properties))
                continue;
            for (const [name, shape] of Object.entries(part.properties)) {
                if (!object(shape))
                    continue;
                const previous = properties[name];
                if (previous === undefined || (object(previous) && Object.keys(previous).length === 0))
                    properties[name] = shape;
            }
        }
        return {
            id: tool.name,
            description: tool.description,
            coreTool: tool.name,
            coreOperation: null,
            fields: Object.entries(properties).map(([name, value]) => ({
                name,
                type: shortSchemaType(value),
                required: Array.isArray(schema.required) && schema.required.includes(name),
                description: object(value) && typeof value.description === 'string' ? value.description : '',
            })),
        };
    });
}
