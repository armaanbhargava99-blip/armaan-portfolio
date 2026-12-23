import { profile } from "@/content/profile";
import { AsciiHero } from "./AsciiHero";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { MaskLines } from "@/components/ui/Reveal";

export function Hero() {
  return (
    <section id="home" data-chapter="home" className="hero" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="mono hero-kicker">
            {profile.descriptor} · {profile.institution}
          </p>
          <MaskLines as="h1" className="display hero-name" lines={["Armaan", "Bhargava"]} />
          <p className="hero-statement serif">{profile.positioning}</p>
          <div className="hero-cta">
            <MagneticButton href="/case-studies" variant="solid" cursor="open">
              Enter the Case Study Lab <span aria-hidden="true">→</span>
            </MagneticButton>
            <MagneticButton href="/#work" variant="outline" cursor="scroll">
              See the work <span aria-hidden="true">↓</span>
            </MagneticButton>
          </div>
        </div>
      </div>
      <div className="hero-art" role="img" aria-label="The name Armaan spelled out in shifting typewriter characters">
        <AsciiHero text="ARMAAN" />
      </div>
    </section>
  );
}
