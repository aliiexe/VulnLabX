"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { LandingHeader } from "./LandingHeader";
import { ContactForm } from "./ContactForm";

const ACCENT = "#ff4000";

const VULN_CARDS = [
  { title: "SQL Injection", desc: "Manipulate queries. Bypass auth.", difficulty: "Medium" },
  { title: "XSS", desc: "Inject script. Steal session.", difficulty: "Easy" },
  { title: "CSRF", desc: "Forge requests. Cross-site actions.", difficulty: "Medium" },
  { title: "IDOR", desc: "Access by ID. Horizontal privilege.", difficulty: "Easy" },
  { title: "SSRF", desc: "Server-side fetch. Internal reach.", difficulty: "Hard" },
  { title: "Path Traversal", desc: "Escape paths. Read files.", difficulty: "Medium" },
  { title: "Command Injection", desc: "Break out. Execute code.", difficulty: "Hard" },
];

function SectionReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function Hero() {
  const { isSignedIn } = useUser();
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      {/* Deep black gradient */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 40%, #0a0a0b 0%, #050506 60%, #000 100%)",
        }}
      />
      {/* Subtle moving grid */}
      <div className="landing-grid-bg pointer-events-none absolute inset-0 opacity-[0.03]" />
      {/* Noise */}
      <div className="landing-noise absolute inset-0" />
      {/* Thin diagonal accent line */}
      <div
        className="pointer-events-none absolute -bottom-[20%] left-[-10%] h-[60vh] w-px rotate-[-25deg] opacity-60"
        style={{ background: `linear-gradient(to bottom, transparent, ${ACCENT}, transparent)` }}
      />

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
        >
          Real vulnerabilities.
          <br />
          Zero simulations.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 max-w-xl mx-auto text-sm font-light tracking-wide text-white/50"
        >
          A controlled lab environment built for serious web security training.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          className="mt-14 flex flex-wrap items-center justify-center gap-4"
        >
          {isSignedIn ? (
            <Link
              href="/dashboard"
              className="group relative rounded border-2 px-8 py-3.5 text-sm font-medium text-white transition-all duration-200"
              style={{ borderColor: ACCENT, backgroundColor: ACCENT }}
            >
              <span className="relative z-10">Dashboard</span>
              <span
                className="absolute inset-0 rounded opacity-0 transition-opacity group-hover:opacity-100"
                style={{ boxShadow: `0 0 24px ${ACCENT}40` }}
              />
            </Link>
          ) : (
            <Link
              href="/rooms"
              className="group relative rounded border-2 px-8 py-3.5 text-sm font-medium text-white transition-all duration-200"
              style={{ borderColor: ACCENT, backgroundColor: ACCENT }}
            >
              <span className="relative z-10">Enter the Labs</span>
              <span
                className="absolute inset-0 rounded opacity-0 transition-opacity group-hover:opacity-100"
                style={{ boxShadow: `0 0 24px ${ACCENT}40` }}
              />
            </Link>
          )}
          <Link
            href="/academy"
            className="rounded border border-white/20 px-8 py-3.5 text-sm font-medium text-white/80 transition-colors hover:border-white/40 hover:text-white"
          >
            Explore Academy
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function VulnerabilityStrip() {
  return (
    <SectionReveal className="border-t border-white/5 py-24">
      <div className="overflow-hidden">
        <motion.div
          className="flex gap-6 px-6"
          animate={{ x: [0, -1920] }}
          transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
        >
          {[...VULN_CARDS, ...VULN_CARDS].map((card, i) => (
            <motion.div
              key={`${card.title}-${i}`}
              whileHover={{ scale: 1.02, y: -4 }}
              className="flex w-[280px] shrink-0 flex-col rounded-lg border border-white/10 bg-white/[0.02] p-6 transition-shadow hover:border-white/15 hover:shadow-lg"
            >
              <div className="h-px w-12 rounded-full bg-[#ff4000]" style={{ boxShadow: `0 0 8px ${ACCENT}` }} />
              <h3 className="mt-4 text-lg font-semibold text-white">{card.title}</h3>
              <p className="mt-1 text-sm text-white/50">{card.desc}</p>
              <span className="mt-4 inline-block w-fit rounded border border-white/10 px-2 py-0.5 text-xs text-white/40">
                {card.difficulty}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionReveal>
  );
}

function HowItWorks() {
  const steps = [
    { num: "01", title: "Learn", line: "Read the attack. Understand the weakness." },
    { num: "02", title: "Exploit", line: "Find the flaw in a live vulnerable app." },
    { num: "03", title: "Prove", line: "Submit the flag. Earn your points." },
  ];
  return (
    <SectionReveal className="border-t border-white/5 px-6 py-24">
      <div className="mx-auto max-w-4xl">
        <div className="grid gap-16 sm:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.num} className="text-center">
              <span className="text-3xl font-light tabular-nums text-white/30">{s.num}</span>
              <span className="ml-2 text-3xl font-light text-white/30">—</span>
              <span className="ml-1 text-xl font-medium text-white">{s.title}</span>
              <p className="mt-3 text-sm text-white/50">{s.line}</p>
            </div>
          ))}
        </div>
        <p className="mt-16 text-center text-sm font-medium text-white/40">
          No VMs. No installs. Just skill.
        </p>
      </div>
    </SectionReveal>
  );
}

const DEMO_PAYLOAD = "' OR 1=1 --";

function DemoSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [typed, setTyped] = useState("");
  const [showResponse, setShowResponse] = useState(false);

  useEffect(() => {
    if (!inView) return;
    setTyped("");
    setShowResponse(false);
    let i = 0;
    const t = setInterval(() => {
      if (i <= DEMO_PAYLOAD.length) {
        setTyped(DEMO_PAYLOAD.slice(0, i));
        i++;
      } else {
        clearInterval(t);
        setTimeout(() => setShowResponse(true), 400);
      }
    }, 90);
    return () => clearInterval(t);
  }, [inView]);

  return (
    <SectionReveal className="border-t border-white/5 px-6 py-24">
      <div ref={ref} className="mx-auto max-w-2xl">
        <div className="rounded-lg border border-white/10 bg-black/50 p-6 font-mono text-sm">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3 text-white/40">
            <span className="h-2 w-2 rounded-full bg-white/30" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="text-white/60">&gt; input</div>
            <div className="text-[#ff4000]">
              {typed}
              {inView && typed.length < DEMO_PAYLOAD.length && (
                <span className="animate-pulse opacity-70">|</span>
              )}
            </div>
            {showResponse && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="text-emerald-400/90"
              >
                Access Granted.
              </motion.div>
            )}
          </div>
        </div>
        {showResponse && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-8 text-center text-sm font-light text-white/50"
          >
            Every vulnerability is intentional.
            <br />
            Every exploit teaches something real.
          </motion.p>
        )}
      </div>
    </SectionReveal>
  );
}

function PointsRanking() {
  return (
    <SectionReveal className="border-t border-white/5 px-6 py-24" delay={0.1}>
      <div className="mx-auto max-w-2xl">
        <div className="rounded-xl border border-white/10 bg-black/30 p-10 text-center">
          <h2 className="text-xl font-semibold text-white">Points & ranking</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/50">
            Earn points per difficulty. Unlock tiers. Collect badges. Streak tracking. Climb the leaderboard.
          </p>
        </div>
      </div>
    </SectionReveal>
  );
}

function AcademyPreview() {
  return (
    <SectionReveal className="border-t border-white/5 px-6 py-24" delay={0.1}>
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div className="rounded-lg border border-white/10 bg-white/[0.02] p-8 font-mono text-sm text-white/60">
            <div className="space-y-2">
              <div># What it is</div>
              <div># Why it happens</div>
              <div># Real-world cases</div>
              <div># How to prevent it</div>
            </div>
          </div>
          <div>
            <ul className="space-y-3 text-sm text-white/60">
              <li>• What it is</li>
              <li>• Why it happens</li>
              <li>• Real-world cases</li>
              <li>• How to prevent it</li>
            </ul>
            <Link
              href="/academy"
              className="mt-6 inline-block rounded border border-[#ff4000]/50 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#ff4000] hover:bg-[#ff4000]/10"
            >
              Read the Academy
            </Link>
          </div>
        </div>
      </div>
    </SectionReveal>
  );
}

function Trust() {
  return (
    <SectionReveal className="border-t border-white/5 px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-light text-white/40">
          Built for serious learners.
          <br />
          Designed for clarity.
          <br />
          Engineered for realism.
        </p>
      </div>
    </SectionReveal>
  );
}

function ContactSection() {
  return (
    <SectionReveal className="border-t border-white/5 px-6 py-24" delay={0.1}>
      <div className="mx-auto max-w-lg">
        <div className="rounded-xl border border-white/10 bg-black/30 p-10">
          <h2 className="text-xl font-semibold text-white">Let&apos;s build better security minds.</h2>
          <div className="mt-8">
            <ContactForm variant="landing" />
          </div>
        </div>
      </div>
    </SectionReveal>
  );
}

function FinalCTA() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="border-t border-white/5 px-6 py-24"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-2xl font-light text-white/80 sm:text-3xl">Ready to step inside?</p>
        <Link
          href="/rooms"
          className="mt-8 inline-block rounded border-2 border-[#ff4000] bg-[#ff4000] px-10 py-4 text-sm font-medium text-white transition-all hover:shadow-[0_0_24px_rgba(255,64,0,0.25)]"
        >
          Start Training
        </Link>
      </div>
    </motion.section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <p className="text-center text-xs text-white/40">
          For <strong className="text-white/60">educational use only</strong>. Labs are intentionally insecure.
        </p>
        <div className="flex flex-wrap justify-center gap-6 text-sm text-white/40">
          <Link href="/" className="hover:text-white/70">Home</Link>
          <Link href="/academy" className="hover:text-white/70">Academy</Link>
          <Link href="/rooms" className="hover:text-white/70">Labs</Link>
          <Link href="/how-it-works" className="hover:text-white/70">How it works</Link>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#050506] text-white">
      <LandingHeader />
      <Hero />
      <VulnerabilityStrip />
      <HowItWorks />
      <DemoSection />
      <PointsRanking />
      <AcademyPreview />
      <Trust />
      <ContactSection />
      <FinalCTA />
      <Footer />
    </div>
  );
}
