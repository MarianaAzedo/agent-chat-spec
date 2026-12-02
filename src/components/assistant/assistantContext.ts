import { createContext, useContext } from 'react';
import { DEFAULT_ASSISTANT, type Assistant } from './assistants';

/** Which assistant is talking. ChatWindow sets it; message components read it. */
export const AssistantContext = createContext<Assistant>(DEFAULT_ASSISTANT);

export const useAssistant = () => useContext(AssistantContext);
