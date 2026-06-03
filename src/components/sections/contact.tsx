import Link from "next/link";
import {
  Facebook,
  Instagram,
  Youtube,
  Mail,
  MessageCircle,
  User,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

export type Socials = {
  facebookPage?: string;
  facebookPersonal?: string;
  instagram?: string;
  instagramPersonal?: string;
  youtube?: string;
  email?: string;
  whatsapp?: string;
};

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/70 transition-all hover:-translate-y-1 hover:border-primary/50 hover:text-primary"
    >
      {children}
    </a>
  );
}

export function ContactSection({
  name,
  socials,
}: {
  name: string;
  socials: Socials;
}) {
  const wa = socials.whatsapp
    ? `https://wa.me/${socials.whatsapp.replace(/[^0-9]/g, "")}`
    : "";
  return (
    <section id="contact" className="section-pad relative bg-white/[0.015]">
      <div className="container mx-auto px-4">
        <Reveal className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-8 text-center md:p-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to grow with intent?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Book a paid session with {name}, or reach out on any platform below.
            Serious founders only — let&apos;s build something real.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="font-semibold">
              <Link href="/book">Book a Session</Link>
            </Button>
            {socials.email ? (
              <Button asChild size="lg" variant="outline">
                <a href={`mailto:${socials.email}`}>Email Me</a>
              </Button>
            ) : null}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {socials.facebookPage ? (
              <SocialIcon href={socials.facebookPage} label="Facebook Page">
                <Facebook className="h-5 w-5" />
              </SocialIcon>
            ) : null}
            {socials.facebookPersonal ? (
              <SocialIcon
                href={socials.facebookPersonal}
                label="Facebook (Personal)"
              >
                <User className="h-5 w-5" />
              </SocialIcon>
            ) : null}
            {socials.instagram ? (
              <SocialIcon href={socials.instagram} label="Instagram">
                <Instagram className="h-5 w-5" />
              </SocialIcon>
            ) : null}
            {socials.instagramPersonal ? (
              <SocialIcon
                href={socials.instagramPersonal}
                label="Instagram (Personal)"
              >
                <Instagram className="h-5 w-5 opacity-70" />
              </SocialIcon>
            ) : null}
            {socials.youtube ? (
              <SocialIcon href={socials.youtube} label="YouTube">
                <Youtube className="h-5 w-5" />
              </SocialIcon>
            ) : null}
            {wa ? (
              <SocialIcon href={wa} label="WhatsApp">
                <MessageCircle className="h-5 w-5" />
              </SocialIcon>
            ) : null}
            {socials.email ? (
              <SocialIcon href={`mailto:${socials.email}`} label="Email">
                <Mail className="h-5 w-5" />
              </SocialIcon>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
