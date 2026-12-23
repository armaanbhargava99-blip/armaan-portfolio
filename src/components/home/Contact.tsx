import { ArrowUpRight } from "lucide-react";
import { contactChannels } from "@/content/contact";
import { MagneticButton } from "@/components/interactions/MagneticButton";
import { MaskLines } from "@/components/ui/Reveal";

export function Contact() {
  const li = contactChannels.find((c) => c.id === "linkedin")!;
  const mail = contactChannels.find((c) => c.id === "email")!;
  return (
    <section id="contact" data-chapter="contact" className="chapter theme-dark contact" aria-labelledby="contact-h">
      <div className="wrap contact-grid">
        <MaskLines as="h2" className="display h2 contact-h" lines={["Let’s talk about", <span key="s" className="serif">business, people and execution.</span>]} />
        <div className="contact-side">
          <p className="lead">Reach me on LinkedIn or by email.</p>
          <MagneticButton href={li.href} variant="solid" cursor="open" label="Message Armaan on LinkedIn (opens LinkedIn)">
            {li.label} <ArrowUpRight size={15} aria-hidden="true" />
          </MagneticButton>
          <p className="mono contact-handle">{li.value}</p>
          <a className="contact-mail link-u" href={mail.href}>
            {mail.value}
          </a>
        </div>
      </div>
      <footer className="wrap site-foot mono">
        <span>© {new Date().getFullYear()} Armaan Bhargava</span>
        <span>Case studies are independent educational simulations, not affiliated with the companies featured.</span>
      </footer>
    </section>
  );
}
