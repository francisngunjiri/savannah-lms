import React, { useState, useCallback } from 'react';
import { Snackbar, SnackbarProps } from '@/components/Snackbar';

type SnackbarType = 'success' | 'error' | 'info';

export const useSnackbar = () => {
    const [snackbarState, setSnackbarState] = useState<Omit<SnackbarProps, 'onClose'> | null>(null);

    const showSnackbar = useCallback((message: string, type: SnackbarType = 'info') => {
        setSnackbarState({ message, type, visible: true });
        setTimeout(() => {
            setSnackbarState(prev => prev ? { ...prev, visible: false } : null); // Mark as invisible for transition
        }, 3000);
        setTimeout(() => {
            setSnackbarState(null); // Fully remove from DOM after transition
        }, 3500); // Give a little extra time for the transition to complete
    }, []);

    const closeSnackbar = useCallback(() => {
        setSnackbarState(prev => prev ? { ...prev, visible: false } : null);
    }, []);

    const RenderedSnackbar = () => {
        if (!snackbarState || !snackbarState.visible) return null; // Only render if visible and state exists

        const snackbarType: SnackbarType = snackbarState.type;

        return (
            <Snackbar
                message={snackbarState.message}
                type={snackbarType}
                visible={snackbarState.visible} // Pass the state-managed visibility
                onClose={closeSnackbar}
            />
        );
    };

    return { Snackbar: RenderedSnackbar, showSnackbar };
};
