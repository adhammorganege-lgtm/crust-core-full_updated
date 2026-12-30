import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { bg: "#120807", ink: "#f6ead9", mute: "#c9b49c", acc: "#e8a45a" }, fontFamily: { display: ["Anton", "Impact", "Haettenschweiler", '"Arial Narrow Bold"', "sans-serif"], serif: ["Fraunces", '"Iowan Old Style"', "Palatino", "Georgia", "serif"] } } }, plugins: [] } satisfies Config;
