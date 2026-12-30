import { createContext, useContext } from 'react';
import { useConnections } from '../hooks/useConnections.js';

const NetworkContext = createContext(null);

export function NetworkProvider({ children }) {
  const network = useConnections();
  return <NetworkContext.Provider value={network}>{children}</NetworkContext.Provider>;
}

export function useNetwork() {
  return useContext(NetworkContext);
}
