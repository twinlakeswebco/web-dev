/** Unconfirmed client screenshots remain local-only. */
export const clientScreensAllowed = import.meta.env.DEV || import.meta.env.INCLUDE_CLIENT_SCREENSHOTS === '1';

/** Publication permission is per project; review approval does not clear other clients. */
export const canShowScreens = (permission: 'confirmed' | 'review-only' | 'pending') => permission === 'confirmed' || permission === 'review-only' || clientScreensAllowed;
