import { WHATSAPP_NUMBER } from "@/lib/imovel";
import WhatsAppIcon from "./WhatsAppIcon";

const DEFAULT_MSG = "Olá! Vim pelo site e gostaria de saber mais sobre os imóveis.";

/** Botão flutuante de WhatsApp (canto inferior direito). */
export default function WhatsAppFloat({ message = DEFAULT_MSG }: { message?: string }) {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-7 right-7 z-[9999] flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_4px_20px_rgba(0,0,0,0.35)] transition-all duration-200 hover:scale-110 hover:shadow-[0_6px_28px_rgba(0,0,0,0.45)]"
    >
      <WhatsAppIcon size={28} />
    </a>
  );
}
