"use client";

import { useEffect, type AnchorHTMLAttributes } from "react";
import { usePathname, useRouter } from "next/navigation";

const CHAVE = "rolar-para-secao";

/** Rola suavemente até a seção, sem mexer na URL (nada de `#imoveis` na barra de endereço). */
export function rolarParaSecao(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else if (id === "hero") window.scrollTo({ top: 0, behavior: "smooth" });
}

/** Na home: se o visitante veio de outra página clicando num link de seção, rola até ela. */
export function useRolarParaSecaoPendente() {
  useEffect(() => {
    let id: string | null = null;
    try {
      // Só lê aqui: no Strict Mode (dev) o efeito roda duas vezes e a segunda precisa achar o valor.
      id = sessionStorage.getItem(CHAVE);
    } catch {
      /* sem sessionStorage: segue sem rolar */
    }
    if (!id) return;
    const alvo = id;
    // O Next ainda pode rolar a página para o topo logo após a navegação; por isso
    // tenta de novo (só se a seção ainda não estiver no topo da tela).
    const timers = [150, 600, 1200].map((ms, n) =>
      setTimeout(() => {
        if (n === 2) {
          try {
            sessionStorage.removeItem(CHAVE);
          } catch {
            /* ignora */
          }
        }
        const el = document.getElementById(alvo);
        if (!el || Math.abs(el.getBoundingClientRect().top) > 100 || alvo === "hero") rolarParaSecao(alvo);
      }, ms),
    );
    return () => timers.forEach(clearTimeout);
  }, []);
}

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { secao: string };

/**
 * Link para uma seção da home. O href continua `/#secao` (funciona sem JavaScript e em
 * "abrir em nova aba"), mas o clique normal rola/navega sem deixar o `#` na URL.
 */
export default function SecaoLink({ secao, onClick, children, ...rest }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <a
      href={`/#${secao}`}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (pathname === "/") {
          rolarParaSecao(secao);
        } else {
          try {
            sessionStorage.setItem(CHAVE, secao);
          } catch {
            /* ignora */
          }
          router.push("/");
        }
      }}
    >
      {children}
    </a>
  );
}
