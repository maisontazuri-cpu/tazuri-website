import React, { lazy, Suspense } from 'react';

// The PDF viewer is heavy; load it only when someone opens it.
const FlipbookModal = lazy(() => import('./FlipbookModal'));

const LazyFlipbook = (props) => {
    if (!props.isOpen) return null;
    return (
        <Suspense fallback={<div className="fixed inset-0 z-[90] bg-black/70" />}>
            <FlipbookModal {...props} />
        </Suspense>
    );
};

export default LazyFlipbook;
