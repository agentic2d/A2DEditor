export type RenderNode = {
    kind: 'drawable';
    id: string;
} | {
    kind: 'group';
    id: string | null;
    order: number;
    isolated: boolean;
    children: readonly RenderNode[];
};
export type RenderPlanNode = {
    kind: 'drawable';
    id: string;
} | {
    kind: 'composite';
    id: string;
    children: RenderPlanNode[];
};
const numberToInt = (v: number) => Number.isNaN(v) ? 0 : Math.min(2147483647, Math.max(-2147483648, Math.trunc(v)));
function noWhenBranchMatchedException(): never {
    throw new RangeError('Unknown render node');
}
function sortKey($drawOrder: ReadonlyMap<string, number>, $partDrawOrders: ReadonlyMap<string, number>, node: RenderNode): number {
    var tmp;
    if (node.kind === 'drawable') {
        var tmp1_elvis_lhs = $drawOrder.get(node.id);
        tmp = numberToInt((tmp1_elvis_lhs == null ? 500 : tmp1_elvis_lhs) + 0.001);
    }
    else {
        if (node.kind === 'group') {
            var tmp2_safe_receiver = node.id;
            var tmp_0;
            if (tmp2_safe_receiver == null) {
                tmp_0 = null;
            }
            else {
                tmp_0 = $partDrawOrders.get(tmp2_safe_receiver);
            }
            var tmp3_safe_receiver = tmp_0;
            var tmp_1;
            if (tmp3_safe_receiver == null) {
                tmp_1 = null;
            }
            else {
                tmp_1 = numberToInt(tmp3_safe_receiver + 0.001);
            }
            var tmp4_elvis_lhs = tmp_1;
            tmp = tmp4_elvis_lhs == null ? node.order : tmp4_elvis_lhs;
        }
        else {
            noWhenBranchMatchedException();
        }
    }
    return tmp;
}
function emit($drawOrder: ReadonlyMap<string, number>, $partDrawOrders: ReadonlyMap<string, number>, group: Extract<RenderNode, {
    kind: 'group';
}>, into: RenderPlanNode[]): void {
    for (const child of [...group.children].sort((a, b) => sortKey($drawOrder, $partDrawOrders, a) - sortKey($drawOrder, $partDrawOrders, b))) {
        if (child.kind === 'drawable')
            into.push({ kind: 'drawable', id: child.id });
        else {
            if (child.kind === 'group') {
                var composite = child.isolated ? true : null;
                var partId = child.id;
                if (!(composite == null) && !(partId == null)) {
                    const subtree: RenderPlanNode[] = [];
                    emit($drawOrder, $partDrawOrders, child, subtree);
                    into.push({ kind: 'composite', id: partId, children: subtree });
                }
                else {
                    emit($drawOrder, $partDrawOrders, child, into);
                }
            }
            else {
                noWhenBranchMatchedException();
            }
        }
    }
}
export function buildRenderPlan(root: Extract<RenderNode, {
    kind: 'group';
}>, drawOrder: ReadonlyMap<string, number> = new Map(), partDrawOrders: ReadonlyMap<string, number> = new Map()): RenderPlanNode[] {
    const nodes: RenderPlanNode[] = [];
    emit(drawOrder, partDrawOrders, root, nodes);
    return nodes;
}
