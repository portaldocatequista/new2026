import { useState, useRef, useCallback, ReactNode } from "react";
import { Trash2, Edit2 } from "lucide-react";

interface SwipeableRowProps {
  children: ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

export function SwipeableRow({ children, onEdit, onDelete, className = "" }: SwipeableRowProps) {
  const [offset, setOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const isHorizontal = useRef<boolean | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const maxSwipe = (onEdit && onDelete) ? -140 : -70;

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
    isHorizontal.current = null;
    setSwiping(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!swiping) return;
    const dx = e.touches[0].clientX - startX.current;
    const dy = e.touches[0].clientY - startY.current;

    if (isHorizontal.current === null) {
      isHorizontal.current = Math.abs(dx) > Math.abs(dy);
      if (!isHorizontal.current) return;
    }
    if (!isHorizontal.current) return;

    const newOffset = Math.max(maxSwipe, Math.min(0, dx + (offset < -10 ? maxSwipe : 0)));
    setOffset(newOffset);
  }, [swiping, maxSwipe, offset]);

  const handleTouchEnd = useCallback(() => {
    setSwiping(false);
    isHorizontal.current = null;
    setOffset(offset < maxSwipe / 2 ? maxSwipe : 0);
  }, [offset, maxSwipe]);

  const resetSwipe = () => setOffset(0);

  return (
    <div className={`relative overflow-hidden rounded-xl md:hidden ${className}`} ref={containerRef}>
      {/* Action buttons behind */}
      <div className="absolute inset-y-0 right-0 flex items-stretch">
        {onEdit && (
          <button
            onClick={() => { resetSwipe(); onEdit(); }}
            className="w-[70px] flex items-center justify-center bg-primary text-white"
          >
            <Edit2 className="h-4 w-4" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={() => { resetSwipe(); onDelete(); }}
            className="w-[70px] flex items-center justify-center bg-destructive text-white"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Content layer */}
      <div
        className="relative bg-card transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${offset}px)`, transitionDuration: swiping ? "0ms" : "200ms" }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>

      {/* Desktop fallback - no swipe needed */}
      <div className="hidden md:contents">
        {children}
      </div>
    </div>
  );
}
