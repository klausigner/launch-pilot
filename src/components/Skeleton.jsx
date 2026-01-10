import React from 'react';

/**
 * Skeleton loader component for loading states
 */
export default function Skeleton({ className = '', variant = 'default' }) {
  const baseClasses = 'animate-pulse bg-gray-200 rounded';
  
  const variants = {
    default: 'h-4 w-full',
    title: 'h-8 w-3/4',
    text: 'h-4 w-full',
    avatar: 'h-12 w-12 rounded-full',
    card: 'h-48 w-full',
    button: 'h-10 w-24',
    list: 'h-16 w-full',
  };

  return (
    <div className={`${baseClasses} ${variants[variant] || variants.default} ${className}`} />
  );
}

/**
 * Skeleton card for launch/partner cards
 */
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-4">
      <Skeleton variant="title" />
      <Skeleton variant="text" className="w-5/6" />
      <Skeleton variant="text" className="w-4/6" />
      <div className="flex gap-2 mt-4">
        <Skeleton variant="button" />
        <Skeleton variant="button" />
      </div>
    </div>
  );
}

/**
 * Skeleton list item
 */
export function SkeletonListItem() {
  return (
    <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
      <Skeleton variant="avatar" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" className="w-3/4" />
        <Skeleton variant="text" className="w-1/2" />
      </div>
      <Skeleton variant="button" />
    </div>
  );
}

/**
 * Skeleton table row
 */
export function SkeletonTableRow({ columns = 4 }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton variant="text" />
        </td>
      ))}
    </tr>
  );
}
