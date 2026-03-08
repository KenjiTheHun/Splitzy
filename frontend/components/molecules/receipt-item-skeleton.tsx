export function ReceiptItemSkeleton() {
  return (
    <li className="flex gap-2 items-center flex-wrap rounded-xl border-2 border-mochi-taro/40 bg-white/60 p-3 animate-pulse">
      <span className="flex-1 min-w-[100px] flex items-center gap-2">
        <span className="h-4 w-24 bg-mochi-taro/30 rounded" />
        <span className="h-3 w-12 bg-mochi-taro/20 rounded" />
      </span>
      <span className="h-8 w-16 bg-mochi-taro/20 rounded" />
      <span className="h-8 w-14 bg-mochi-taro/20 rounded" />
    </li>
  );
}

export function ReceiptItemSkeletonList() {
  return (
    <ul className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <ReceiptItemSkeleton key={i} />
      ))}
    </ul>
  );
}
