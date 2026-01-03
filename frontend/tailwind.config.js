/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                cyber: {
                    black: "#0a0a0a",
                    dark: "#121212",
                    primary: "#00ff9d", // Hacker Green
                    alert: "#ff0055",   // Danger Red
                    dim: "#ffffff20"
                }
            },
            fontFamily: {
                mono: ['"Fira Code"', 'monospace'],
            }
        },
    },
    plugins: [],
}