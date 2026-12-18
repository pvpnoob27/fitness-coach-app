import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppProvider";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "PulseCoach — Dein moderner Fitness-Coach",
  description:
    "Workouts tracken, 48+ Übungen mit Muskel-Anatomie entdecken, Pausen-Timer nutzen und Trainings-Streaks aufbauen.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090b0f",
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('pulsecoach_theme');
    if (t === 'dark-carbon' || t === 'clean-light' || t === 'cyber-synth' || t === 'forest-focus') {
      document.documentElement.setAttribute('data-theme', t);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark-carbon');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" data-theme="dark-carbon" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
