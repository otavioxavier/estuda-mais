import { Crimson_Pro, Josefin_Sans, Source_Sans_3 } from "next/font/google";

export const crimsonPro = Crimson_Pro({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-reading",
});

export const sourceSans = Source_Sans_3({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-sans",
});

export const josefinSans = Josefin_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-brand",
});
