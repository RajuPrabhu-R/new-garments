export function ProductGridSkeleton({ count = 4, cols = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4', dark = false }) {
  const shimmer = dark ? 'rsv-skeleton-dark' : 'rsv-skeleton';
  return (
    <div className={`grid ${cols} gap-x-2 lg:gap-x-3 gap-y-6`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col">
          <div className={`aspect-[3/4] w-full ${shimmer}`} />
          <div className="pt-3 px-1 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className={`h-3 w-2/3 ${shimmer}`} />
              <div className={`h-3 w-10 ${shimmer}`} />
            </div>
            <div className={`h-2.5 w-1/3 ${shimmer}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategoryGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col">
          <div className="aspect-[3/4] w-full rsv-skeleton" />
          <div className="px-2 py-2.5 flex items-center justify-between">
            <div className="h-3 w-16 rsv-skeleton" />
            <div className="h-2.5 w-4 rsv-skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SectionSpinner({ label = 'Loading section...' }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3">
      <div className="h-6 w-6 rounded-full border-2 border-[#E5E5E5] border-t-[#0A0A0A] animate-spin" />
      <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#6B6B6B]">
        {label}
      </span>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 lg:px-8 pt-[72px] lg:pt-[62px] pb-16">
      <div className="h-4 w-48 rsv-skeleton mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-[1.25fr_340px] lg:grid-cols-[1.45fr_420px] gap-6 lg:gap-14">
        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2 aspect-[3/4] rsv-skeleton" />
          <div className="aspect-[3/4] rsv-skeleton" />
          <div className="aspect-[3/4] rsv-skeleton" />
        </div>
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="h-3 w-28 rsv-skeleton" />
            <div className="h-6 w-3/4 rsv-skeleton" />
            <div className="h-4 w-full rsv-skeleton" />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rsv-skeleton" />
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[44px] rsv-skeleton" />
            ))}
          </div>
          <div className="h-[48px] w-full rsv-skeleton" />
        </div>
      </div>
    </div>
  );
}
