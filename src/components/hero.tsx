"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Circle, ChevronDown, ArrowRight } from "lucide-react";
import { ElegantShape } from "@/components/ui/shape-landing-hero";
import { Button } from "@/components/ui/button";

// 3D canvas must not render on the server.
const Avatar3D = dynamic(() => import("@/components/avatar-3d"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-white/30">
      Loading 3D…
    </div>
  ),
});

// Floating SVG paths (from the Background Paths design) used as a subtle layer.
function FloatingPaths({ position }: { position: number }) {
  const paths = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
      380 - i * 5 * position
    } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
      152 - i * 5 * position
    } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
      684 - i * 5 * position
    } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none opacity-40">
      <svg className="h-full w-full text-white" viewBox="0 0 696 316" fill="none">
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.05 + path.id * 0.02}
            initial={{ pathLength: 0.3, opacity: 0.4 }}
            animate={{
              pathLength: 1,
              opacity: [0.2, 0.5, 0.2],
              pathOffset: [0, 1, 0],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        ))}
      </svg>
    </div>
  );
}

function AnimatedTitle({ line, gold }: { line: string; gold?: boolean }) {
  return (
    <span className="block">
      {line.split(" ").map((word, wi) => (
        <span key={wi} className="mr-3 inline-block last:mr-0">
          {word.split("").map((letter, li) => (
            <motion.span
              key={`${wi}-${li}`}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: 0.3 + wi * 0.08 + li * 0.025,
                type: "spring",
                stiffness: 150,
                damping: 25,
              }}
              className={
                gold
                  ? "inline-block bg-gradient-to-r from-[#f5e7a3] via-[#d4af37] to-[#b8860b] bg-clip-text text-transparent"
                  : "inline-block bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent"
              }
            >
              {letter}
            </motion.span>
          ))}
        </span>
      ))}
    </span>
  );
}

export type HeroProps = {
  badge: string;
  title1: string;
  title2: string;
  subtitle: string;
  modelUrl?: string;
  photoUrl?: string;
  name: string;
};

export function Hero({
  badge,
  title1,
  title2,
  subtitle,
  modelUrl,
  photoUrl,
  name,
}: HeroProps) {
  return (
    <section
      id="home"
      className="relative min-h-screen w-full overflow-hidden bg-[#030303]"
    >
      {/* ambient gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.06] via-transparent to-rose-500/[0.06] blur-3xl" />

      {/* floating SVG paths layer */}
      <div className="absolute inset-0">
        <FloatingPaths position={1} />
        <FloatingPaths position={-1} />
      </div>

      {/* elegant floating shapes layer */}
      <div className="absolute inset-0 overflow-hidden">
        <ElegantShape
          delay={0.3}
          width={600}
          height={140}
          rotate={12}
          gradient="from-indigo-500/[0.15]"
          className="left-[-10%] top-[15%] md:left-[-5%]"
        />
        <ElegantShape
          delay={0.5}
          width={500}
          height={120}
          rotate={-15}
          gradient="from-amber-500/[0.18]"
          className="right-[-5%] top-[68%] md:right-[0%]"
        />
        <ElegantShape
          delay={0.4}
          width={300}
          height={80}
          rotate={-8}
          gradient="from-rose-500/[0.15]"
          className="bottom-[6%] left-[4%] md:left-[10%]"
        />
        <ElegantShape
          delay={0.6}
          width={200}
          height={60}
          rotate={20}
          gradient="from-violet-500/[0.15]"
          className="right-[14%] top-[8%] md:right-[20%]"
        />
      </div>

      {/* content */}
      <div className="container relative z-10 mx-auto grid min-h-screen grid-cols-1 items-center gap-6 px-4 py-24 lg:grid-cols-2 lg:gap-4 lg:py-0">
        {/* LEFT — copy */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1"
          >
            <Circle className="h-2 w-2 fill-amber-400/90 text-amber-400" />
            <span className="text-sm tracking-wide text-white/60">{badge}</span>
          </motion.div>

          <h1 className="mb-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
            <AnimatedTitle line={title1} />
            <AnimatedTitle line={title2} gold />
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="mx-auto mb-8 max-w-xl text-base font-light leading-relaxed text-white/50 sm:text-lg lg:mx-0"
          >
            {subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
          >
            <Button
              asChild
              size="lg"
              className="group h-12 px-7 text-base font-semibold"
            >
              <Link href="/book?type=mentorship">
                Get Mentorship
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-white/15 bg-white/[0.02] px-7 text-base text-white hover:bg-white/[0.06]"
            >
              <Link href="/book?type=consultancy">Book a Consultation</Link>
            </Button>
          </motion.div>
        </div>

        {/* RIGHT — 3D greeter */}
        <div className="relative order-1 h-[360px] w-full lg:order-2 lg:h-[600px]">
          <Avatar3D modelUrl={modelUrl} />

          {/* real photo float (immediate likeness while 3D is stylized) */}
          {photoUrl ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="absolute bottom-4 right-2 hidden overflow-hidden rounded-2xl border border-white/10 shadow-2xl backdrop-blur md:block"
            >
              <Image
                src={photoUrl}
                alt={name}
                width={120}
                height={150}
                className="h-[150px] w-[120px] object-cover"
                unoptimized
              />
            </motion.div>
          ) : null}
        </div>
      </div>

      {/* bottom fade + scroll cue */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030303] to-transparent" />
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1.6 },
          y: { repeat: Infinity, duration: 1.8 },
        }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-white/40 hover:text-white/70"
        aria-label="Scroll down"
      >
        <ChevronDown className="h-7 w-7" />
      </motion.a>
    </section>
  );
}
