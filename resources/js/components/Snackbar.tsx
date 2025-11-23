import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, X } from 'lucide-react';

export interface SnackbarProps {
    message: string;
    type: 'success' | 'error' | 'info';
    visible: boolean;
    onClose: () => void;
}

const snackbarConfig = {
    success: {
        icon: CheckCircle,
        bg: 'bg-competency-4',
        text: 'text-white',
    },
    error: {
        icon: AlertTriangle,
        bg: 'bg-competency-1',
        text: 'text-white',
    },
    info: {
        icon: AlertTriangle,
        bg: 'bg-blue-500',
        text: 'text-white',
    },
};

export const Snackbar: React.FC<SnackbarProps> = ({ message, type, visible, onClose }) => {
    const [show, setShow] = useState(visible);

    useEffect(() => {
        setShow(visible);
    }, [visible]);

    if (!show) {
        return null;
    }

    const config = snackbarConfig[type];
    const Icon = config.icon;

    return (
        <div
            className={`fixed bottom-4 right-4 flex items-center gap-4 p-4 rounded-lg shadow-lg transition-transform transform ${
                show ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            } ${config.bg} ${config.text}`}
        >
            <Icon className="h-6 w-6" />
            <span className="font-semibold">{message}</span>
            <button onClick={onClose} className="ml-auto p-1 rounded-full hover:bg-white/20">
                <X className="h-5 w-5" />
            </button>
        </div>
    );
};
