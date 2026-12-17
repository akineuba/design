/**
 * Phones (below 768px): anchored panels (Popover, ActionMenu) become a bottom sheet, full width,
 * rounded on top, sliding up over a dim backdrop. Larger screens keep the anchored panel.
 */
export const sheetClasses =
  'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:top-auto max-md:left-0 max-md:right-0 max-md:z-50 max-md:mt-0 max-md:w-auto max-md:min-w-0 max-md:max-h-[85vh] max-md:overflow-y-auto max-md:rounded-b-none max-md:rounded-t-2xl max-md:border-x-0 max-md:border-b-0 max-md:pb-[max(env(safe-area-inset-bottom),8px)] max-md:shadow-lg max-md:animate-sheet-up';

/** The dim layer behind a bottom sheet on phones. Tapping it closes the sheet. */
export const sheetBackdropClasses = 'fixed inset-0 z-50 animate-fade-in bg-overlay md:hidden';
