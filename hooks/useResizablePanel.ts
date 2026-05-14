/**
 * hooks/useResizablePanel.ts
 * Drives the resize behavior of a right-anchored drawer. Returns the
 * current width plus props for a drag handle on the panel's left edge.
 *
 * Implementation uses native mousedown/mousemove/mouseup — no libraries.
 * A useRef captures the (clientX, width) at drag start so each move event
 * computes the delta cheaply without depending on stale closure state.
 *
 * Width is clamped to [minWidth, maxWidth]. Because the drawer is fixed to
 * the right edge, dragging LEFT increases width (delta = startX - currentX).
 */

"use client";

import { useCallback, useRef, useState } from "react";

interface DragHandleProps {
  onMouseDown: (e: React.MouseEvent) => void;
}

interface UseResizablePanelReturn {
  width: number;
  dragHandleProps: DragHandleProps;
}

// Hook entry point — params control bounds, default width is initial state.
export function useResizablePanel(
  defaultWidth: number,
  minWidth: number,
  maxWidth: number,
): UseResizablePanelReturn {
  const [width, setWidth] = useState<number>(defaultWidth);
  // Tracks the drag-start cursor X and starting panel width.
  const dragStart = useRef<{ x: number; width: number } | null>(null);

  // Begin a drag: capture starting position and bind window listeners.
  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      dragStart.current = { x: e.clientX, width };
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      // While dragging, compute the new width and clamp to bounds.
      const onMove = (ev: MouseEvent) => {
        if (!dragStart.current) return;
        const delta = dragStart.current.x - ev.clientX;
        const next = Math.max(
          minWidth,
          Math.min(maxWidth, dragStart.current.width + delta),
        );
        setWidth(next);
      };

      // Release: clean up listeners and restore cursor.
      const onUp = () => {
        dragStart.current = null;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [width, minWidth, maxWidth],
  );

  return { width, dragHandleProps: { onMouseDown } };
}
