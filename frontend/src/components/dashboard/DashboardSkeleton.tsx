import type { ReactNode } from 'react';

export function DashboardSkeleton(): ReactNode {
  return (
    <div
      role="status"
      aria-label="Memuat ringkasan dashboard"
      aria-busy="true"
      className="flex flex-col gap-6"
    >
      {/* Greeting Skeleton */}
      <div className="flex flex-col gap-2">
        <div className="h-8 w-56 animate-pulse rounded-nc bg-sand" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-nc bg-sand" />
      </div>

      {/* Main Content Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Chats Card Skeleton */}
        <div className="flex flex-col gap-4 rounded-nc border border-rule bg-sheet p-6 lg:col-span-7">
          <div className="h-6 w-40 animate-pulse rounded-nc bg-sand" />
          <div className="flex flex-col gap-4 border-t border-rule pt-4">
            <div className="h-6 w-3/4 animate-pulse rounded-nc bg-sand" />
            <div className="h-4 w-full animate-pulse rounded-nc bg-sand" />
            <div className="h-4 w-48 animate-pulse rounded-nc bg-sand" />
          </div>
          <div className="flex flex-col gap-4 border-t border-rule pt-4">
            <div className="h-6 w-2/3 animate-pulse rounded-nc bg-sand" />
            <div className="h-4 w-5/6 animate-pulse rounded-nc bg-sand" />
            <div className="h-4 w-40 animate-pulse rounded-nc bg-sand" />
          </div>
        </div>

        {/* Popular FAQ Panel Skeleton */}
        <div className="flex flex-col gap-4 rounded-nc border border-rule bg-sand p-6 lg:col-span-5">
          <div className="h-6 w-44 animate-pulse rounded-nc bg-sheet/80" />
          <div className="h-12 w-full animate-pulse rounded-nc bg-sheet/80" />
          <div className="h-12 w-full animate-pulse rounded-nc bg-sheet/80" />
          <div className="h-12 w-full animate-pulse rounded-nc bg-sheet/80" />
        </div>
      </div>
    </div>
  );
}
