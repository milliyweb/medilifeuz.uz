import { Phone, Send } from "lucide-react";

const PHONE_NUMBER = "+998957461111";
const TELEGRAM_URL = "https://t.me/Medillife";

export function FloatingContact() {
  return (
    <aside
      aria-label="Bog‘lanish"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6 sm:gap-3"
    >
      <a
        href={`tel:${PHONE_NUMBER}`}
        aria-label="Bog‘lanish: +998 95 746 11 11"
        className="pointer-events-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:px-5"
      >
        <Phone aria-hidden="true" className="h-5 w-5" />
        <span>Bog‘lanish</span>
      </a>
      <a
        href={TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Telegram orqali bog‘lanish"
        className="pointer-events-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-sm font-semibold text-card-foreground shadow-lg transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:px-5"
      >
        <Send aria-hidden="true" className="h-5 w-5 text-primary" />
        <span>Telegram orqali</span>
      </a>
    </aside>
  );
}
