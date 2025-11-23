import React from 'react';
import { ChevronDown } from 'lucide-react';

type Option = {
    id: string | number;
    name: string;
};

interface DropdownProps {
    options: Option[];
    value: string | number | null;
    onChange: (value: string | number) => void;
    placeholder: string;
    disabled?: boolean;
    className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
    options,
    value,
    onChange,
    placeholder,
    disabled = false,
    className = '',
}) => {
    const selectedOption = options.find(option => option.id === value);

    return (
        <div className={`relative ${className}`}>
            <select
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className="w-full appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
                <option value="" disabled>
                    {placeholder}
                </option>
                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.name}
                    </option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <ChevronDown className="h-4 w-4" />
            </div>
        </div>
    );
};
