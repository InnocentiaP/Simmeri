import { Heart } from "lucide-react";

const IMG = "/images/simmeri";

// Three-photo banner across the top of Home.
export function HomeHero({ quote }: { quote: string }) {
  return (
    <div className="grid h-40 grid-cols-1 overflow-hidden rounded-3xl border border-border/60 shadow-[var(--shadow-cozy)] sm:h-48 md:grid-cols-[1fr_1.4fr_1fr] lg:h-56">
      <img
        src={`${IMG}/creamy-mushroom-pasta.jpg`}
        alt=""
        className="hidden h-full w-full object-cover md:block"
      />
      <div className="relative h-full">
        <img
          src={`${IMG}/lemon-garlic-salmon.jpg`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-coffee/45 via-coffee/35 to-coffee/55" />
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-cream">
          <p className="font-display text-xl leading-tight drop-shadow sm:text-2xl lg:text-3xl">
            {quote}
          </p>
          <p className="mt-1 font-hand text-2xl text-cream/95 drop-shadow sm:text-3xl">
            Let's cook something good.
          </p>
          <Heart className="mt-2 h-5 w-5 text-cream/90" aria-hidden="true" />
        </div>
      </div>
      <img
        src={`${IMG}/chicken-pesto-orzo.jpg`}
        alt=""
        className="hidden h-full w-full object-cover md:block"
      />
    </div>
  );
}

// Closing line at the bottom of Home.
export function HomeFooterBanner() {
  return (
    <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-cream-deep/40 px-6 py-6 text-center shadow-[var(--shadow-soft)]">
      <img
        src={`${IMG}/meri-head.png`}
        loading="lazy"
        alt=""
        className="absolute bottom-0 left-4 hidden h-20 w-auto opacity-90 sm:block"
      />
      <div>
        <p className="font-display text-lg text-cocoa">
          You don't need a perfect kitchen to cook something wonderful.
        </p>
        <p className="mt-0.5 font-hand text-xl text-caramel">— Meri ♡</p>
      </div>
    </div>
  );
}
