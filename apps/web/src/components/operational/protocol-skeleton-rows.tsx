export function ProtocolSkeletonRows({ cols = 7, rows = 4 }: { cols?: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <tr key={i} className="border-t border-rx-line/60">
          <td colSpan={cols} className="px-4 py-4">
            <div className="h-4 animate-pulse rounded bg-rx-line/40" />
          </td>
        </tr>
      ))}
    </>
  );
}
