/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'dark-bg': '#0A0A0A',
                'card-bg': '#151515',
                'accent-green': '#22C55E',
                'accent-red': '#EF4444',
                'accent-yellow': '#EAB308',
            }
        },
    },
    plugins: [],
}
