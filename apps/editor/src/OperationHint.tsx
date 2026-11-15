export function OperationHint({ reason }: {
    reason: string | null | undefined;
}) {
    return reason ? (<p role="note" className="operation-hint">
      不可用原因：{reason}
    </p>) : null;
}
