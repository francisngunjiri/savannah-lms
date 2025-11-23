import React from 'react';

interface ScoreSelectorProps {
    value: number | null;
    onChange: (value: number) => void;
    placeholder?: string;
}

const scoreColorMap: { [key: number]: string } = {
    4: 'bg-competency-4 text-white', // Exceeding
    3: 'bg-competency-3 text-white', // Meeting
    2: 'bg-competency-2 text-gray-800', // Approaching
    1: 'bg-competency-1 text-white', // Not Meeting
};

export const ScoreSelector: React.FC<ScoreSelectorProps> = ({
    value,
    onChange,
    placeholder = '—',
}) => {
    const bgColor = value ? scoreColorMap[value] : 'bg-gray-200 dark:bg-gray-700';

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedValue = e.target.value;
        if (selectedValue) {
            onChange(Number(selectedValue));
        }
    };

    return (
        <select
            value={value ?? ''}
            onChange={handleChange}
            className={`w-full appearance-none border-0 rounded-md p-2 text-center font-semibold transition-colors ${bgColor}`}
        >
            <option value="" disabled>
                {placeholder}
            </option>
            <option value="4">4</option>
            <option value="3">3</option>
            <option value="2">2</option>
            <option value="1">1</option>
        </select>
    );
};
