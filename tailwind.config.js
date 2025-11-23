/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');

export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
                headings: ['Outfit', 'sans-serif'],
            },
            colors: {
                // Savannah Enterprise Palette
                primary: {
                    DEFAULT: '#0F172A', // Nairobi Navy
                },
                secondary: {
                    DEFAULT: '#10B981', // CBC Emerald
                },
                accent: {
                    DEFAULT: '#F59E0B', // Safari Gold
                },
                background: {
                    DEFAULT: '#F8FAFC', // Paper White
                },
                error: {
                    DEFAULT: '#EF4444', // Acacia Red
                },

                // CBC Competency Mapping
                'competency-4': '#10B981', // Exceeding (Emerald)
                'competency-3': '#3B82F6', // Meeting (Blue-500)
                'competency-2': '#F59E0B', // Approaching (Gold/Amber)
                'competency-1': '#EF4444', // Not Meeting (Red)

                // Dark Mode
                dark: {
                    background: '#111827',
                    text: '#F3F4F6',
                },
            },
        },
    },

    plugins: [],
};
