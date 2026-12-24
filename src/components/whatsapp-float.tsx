import { company } from "@/lib/content";

const greeting = "Hello TruPaid Billing, I would like to learn more about your services.";

export function WhatsAppFloat() {
  const href = `${company.whatsappHref}?text=${encodeURIComponent(greeting)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message TruPaid Billing on WhatsApp (opens in a new tab)"
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_28px_-10px_rgba(23,43,69,0.55)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4F98]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white md:bottom-6 md:right-6"
    >
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 fill-current">
        <path d="M16.04 2.003a13.93 13.93 0 0 0-11.82 21.3L2.35 29.65l6.5-1.707A13.93 13.93 0 1 0 16.04 2.003Zm0 25.52a11.55 11.55 0 0 1-5.89-1.61l-.422-.25-3.86 1.014 1.03-3.765-.274-.436a11.55 11.55 0 1 1 9.416 5.047Zm6.34-8.654c-.347-.174-2.05-1.012-2.368-1.127-.318-.116-.55-.174-.781.173-.231.347-.897 1.127-1.1 1.358-.202.231-.405.26-.752.087-.347-.174-1.465-.54-2.79-1.72-1.03-.92-1.726-2.057-1.928-2.404-.202-.347-.022-.535.152-.708.156-.156.347-.405.52-.607.174-.202.232-.347.348-.578.116-.231.058-.434-.03-.607-.087-.173-.781-1.88-1.07-2.574-.28-.674-.564-.583-.78-.594l-.666-.012c-.231 0-.607.087-.925.434-.318.347-1.214 1.185-1.214 2.89 0 1.707 1.243 3.357 1.416 3.588.173.231 2.447 3.736 5.93 5.238.829.358 1.476.572 1.98.732.832.265 1.59.228 2.19.138.667-.1 2.05-.839 2.34-1.65.29-.81.29-1.503.203-1.648-.087-.145-.318-.231-.665-.405Z" />
      </svg>
    </a>
  );
}
