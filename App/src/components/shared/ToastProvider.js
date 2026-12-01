import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Snackbar } from 'react-native-paper';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message: String(message || ''), type });
  }, []);
  const value = useMemo(() => showToast, [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Snackbar
        visible={Boolean(toast)}
        onDismiss={() => setToast(null)}
        duration={3500}
        action={{ label: 'Fermer', onPress: () => setToast(null) }}
        style={toast?.type === 'error' ? { backgroundColor: '#8F2D25' } : undefined}
      >
        {toast?.message || ''}
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
