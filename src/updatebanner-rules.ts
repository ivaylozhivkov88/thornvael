/**
 * Pure rules for the in-game update banner, kept free of DOM and service-worker imports so they can be
 * unit tested. `src/updatebanner.ts` renders these; `src/sw.ts` decides when the worker takes over.
 */
export const UPDATE_BANNER_TEXT = 'Нова версия — презареди';
export const UPDATE_BANNER_ACTION = 'Презареди';

/** Applying an update while the tab is hidden cannot interrupt play, so that is when it happens by itself. */
export const canAutoApply = (hidden: boolean): boolean => hidden;
