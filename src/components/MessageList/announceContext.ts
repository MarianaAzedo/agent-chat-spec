import { createContext, useContext } from 'react';

/**
 * Lets components inside MessageList send text to its single live region
 * (for example "Case number copied."). Outside a MessageList it does nothing.
 */
export const AnnounceContext = createContext<(text: string) => void>(() => {});

export const useAnnounce = () => useContext(AnnounceContext);
