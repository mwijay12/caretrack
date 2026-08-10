interface SearchHighlightProps {
  text: string;
  query: string;
  className?: string;
}

export default function SearchHighlight({
  text,
  query,
  className,
}: SearchHighlightProps) {
  if (!query.trim() || !text) {
    return <span className={className}>{text}</span>;
  }

  const regex = new RegExp(
    `(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "gi"
  );
  const parts = text.split(regex);

  return (
    <span className={className}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className="bg-yellow-200 text-yellow-900 rounded px-0.5 not-italic font-semibold"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}
