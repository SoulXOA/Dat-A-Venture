// Shows mission text with **bold** and `code` written the Markdown way.
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith("`") && part.endsWith("`"))
          return (
            <code key={i} className="rounded bg-mist px-1 py-0.5 text-[0.9em]">
              {part.slice(1, -1)}
            </code>
          );
        return part;
      })}
    </>
  );
}
