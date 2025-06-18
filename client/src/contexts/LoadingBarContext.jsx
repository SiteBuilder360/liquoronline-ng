import React, { createContext, useContext, useRef } from 'react';

const LoadingBarContext = createContext();

export const useLoadingBar = () => {
  const context = useContext(LoadingBarContext);
  if (!context) {
    throw new Error('useLoadingBar must be used within a LoadingBarProvider');
  }
  return context;
};

export const LoadingBarProvider = ({ children }) => {
  const ref = useRef(null);

  const start = () => {
    if (ref.current) {
      ref.current.continuousStart();
    }
  };

  const complete = () => {
    if (ref.current) {
      ref.current.complete();
    }
  };

  const value = {
    ref,
    start,
    complete,
  };

  return (
    <LoadingBarContext.Provider value={value}>
      {children}
    </LoadingBarContext.Provider>
  );
}; 