import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HeroProps {
  onExploreAll: () => void;
  onExploreEvening: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreAll, onExploreEvening }) => {
  return (
    <section
      id="top"
      className="relative w-full h-[560px] sm:h-[640px] lg:h-[calc(100svh-110px)] lg:min-h-[600px] lg:max-h-[820px] overflow-hidden bg-parchment border-b border-stone-border"
    >
      {/* Full-bleed campaign image anchored right so model & plinth remain unobstructed */}
      <img
        src="/images/hero-campaign.jpg"
        alt="Maison Sorel Automne Hiver 2026 leather handbag campaign in sunlit Parisian limestone salon"
        className="absolute inset-0 w-full h-full object-cover object-[76%_22%] sm:object-[72%_25%] lg:object-center"
      />

      {/* Gentle tonal veil solely on the left limestone space for crisp readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ivory/90 via-ivory/40 to-transparent sm:bg-gradient-to-r sm:from-ivory/85 sm:via-ivory/45 sm:to-transparent"
      />

      {/* Editorial Foreground */}
      <div className="relative z-10 max-w-[1440px] mx-auto h-full px-5 sm:px-10 lg:px-14 flex flex-col justify-end pb-11 sm:justify-center sm:pb-0">
        <div className="max-w-[490px] animate-fadeUp">
          <p className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.26em] text-espresso/80 mb-3.5 sm:mb-5">
            Automne / Hiver 2026 · Paris
          </p>

          <h1 className="font-serif font-light text-[44px] sm:text-[62px] lg:text-[74px] leading-[0.98] tracking-[-0.015em] text-espresso">
            Sculpted <span className="italic font-normal">in</span>
            <br />
            Quiet Leather
          </h1>

          <p className="mt-4 sm:mt-6 text-[13.5px] sm:text-[15px] leading-[1.65] text-espresso/80 font-light max-w-[400px]">
            Twenty architectural handbags cut from full-grain Italian calfskin,
            saddle-stitched by hand with solid brushed brass hardware.
          </p>

          <div className="mt-7 sm:mt-9 flex flex-wrap items-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={onExploreAll}
              className="group inline-flex items-center gap-3 bg-espresso text-ivory px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-espresso-soft transition-colors duration-300"
            >
              <span>Explore 20 Pieces</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5] transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onExploreEvening}
              className="editorial-link text-[11px] uppercase tracking-[0.2em] text-espresso pb-0.5 border-b border-espresso/40 hover:border-espresso transition-colors"
            >
              Nocturne Capsule
            </button>
          </div>
        </div>
      </div>

      {/* Discreet bottom-left edition index */}
      <div className="hidden lg:flex absolute bottom-6 left-14 z-10 items-center gap-4 text-[10px] uppercase tracking-[0.22em] text-espresso/65 font-numeric">
        <span>No. 01 — 20</span>
        <span className="w-8 h-px bg-espresso/30" />
        <span>LWG Gold Certified Tanneries</span>
      </div>
    </section>
  );
};
