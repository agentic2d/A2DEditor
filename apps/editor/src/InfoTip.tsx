export function InfoTip({ text }: {
    text: string;
}) {
    return (<span className="info-tip" tabIndex={0} aria-label={text}>
      ⓘ<span role="tooltip">{text}</span>
    </span>);
}
