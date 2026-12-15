import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Syne } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { NotificacionesProvider } from "@/components/Notificaciones";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

// Sistema común (.design/DESIGN.md): Syne para títulos y cifras grandes; Instrument Sans para la interfaz.
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  title: "Traspaso · Supply (prototipo)",
  description: "Prototipo de ficha única de vivienda con campos obligatorios por etapa y traspaso automático a reformas.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0B0B",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${syne.variable} ${instrument.variable}`}>
      <body>
        <StoreProvider>
          <NotificacionesProvider>
            <AppShell>{children}</AppShell>
          </NotificacionesProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
