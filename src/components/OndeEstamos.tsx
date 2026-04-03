export default function OndeEstamos() {
  return (
    <section id="onde-estamos" className="section-sm bg-[var(--color-surface)]">
      <div className="container-wide">
        <h2
          className="text-center mb-8 tracking-widest uppercase"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--text-2xl)",
            fontWeight: 700,
            letterSpacing: "0.2em",
          }}
        >
          Onde Estamos
        </h2>

        <div className="w-full rounded-lg overflow-hidden border border-[var(--color-border)] shadow-sm">
          <iframe
            title="Localização Rafael Rodrigues Imóveis"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3674.385597171286!2d-42.47850252384004!3d-22.93602207923448!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x975e830a6a6c9d%3A0x67f243d18c528cd!2sAv.%20Oce%C3%A2nica%2C%201662%20-%20Ita%C3%BAna%2C%20Saquarema%20-%20RJ%2C%2028990-000!5e0!3m2!1spt-BR!2sbr!4v1775245383239!5m2!1spt-BR!2sbr"
            width="100%"
            height="480"
            style={{ border: 0, display: "block" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
