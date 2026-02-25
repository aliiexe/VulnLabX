import Link from "next/link";
import { LandingHeader } from "@/components/LandingHeader";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <LandingHeader />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <header className="mb-12">
          <h1 className="text-3xl font-semibold text-text-primary sm:text-4xl">
            How the labs work
          </h1>
          <p className="mt-2 text-text-secondary">
            A short overview for anyone curious about the platform.
          </p>
        </header>

      <div className="space-y-10 text-text-secondary">
        <section>
          <h2 className="text-lg font-semibold text-text-primary">What you do</h2>
          <p className="mt-2 leading-relaxed">
            Each lab is a small mock environment (e.g. a blog, a user portal, a form) that contains an intentional vulnerability. You explore the app, find the flaw, and use it to obtain a <strong className="text-text-primary">flag</strong> — a secret string in the form <code className="rounded bg-white/10 px-1 text-text-primary">FLAG{`{...}`}</code>. Once you have the flag, you submit it in the lab header. If it’s correct, the challenge is marked complete and you earn points.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">How we check your flag</h2>
          <p className="mt-2 leading-relaxed">
            Flags are generated per user and per challenge using a secret key. When you submit a string, the backend hashes it and compares it to the expected value for your account and that lab. No one else’s flag will work for you, so you can’t “share” solutions — you have to find the vulnerability and extract the flag yourself.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">Difficulties</h2>
          <p className="mt-2 leading-relaxed">
            Most labs have three levels: <span className="text-emerald-400 font-medium">Easy</span>, <span className="text-amber-400 font-medium">Medium</span>, and <span className="text-rose-400 font-medium">Hard</span>. Easy gives more hints and straightforward exploitation; Hard gives fewer hints and may require extra steps. Points scale with difficulty. You pick the level before entering the lab.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">Academy + Labs</h2>
          <p className="mt-2 leading-relaxed">
            The Academy has one article per vulnerability type (SQL injection, XSS, IDOR, etc.): what it is, how it’s exploited, and how to fix it. Use the Academy to learn, then head to Labs to practice on mock sites. No prior setup — just sign in, pick a lab, and enter the environment.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-text-primary">Local use only</h2>
          <p className="mt-2 leading-relaxed">
            VulnLabX is meant for local or private training. The labs contain real vulnerabilities on purpose. Don’t deploy them to the internet or use the techniques against systems you don’t own.
          </p>
        </section>
      </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link href="/rooms" className="btn-primary">
            Browse labs
          </Link>
          <Link href="/academy" className="btn-secondary">
            Academy
          </Link>
        </div>
      </div>
    </div>
  );
}
