import { motion } from "framer-motion";
import { CheckCheck, Lock, MessageCircle, Sparkles, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { APP_NAME } from "@/constants";
import { Avatar } from "@/components/ui/Avatar";

const PREVIEW = [
  { name: "Sofia Marchetti", hue: 330, text: "The new onboarding flow is ready ✨", mine: false },
  { name: "You", hue: 235, text: "Amazing — ship it Thursday! 🚀", mine: true },
  { name: "Daniel Okafor", hue: 210, text: "Staging is green. All systems go ✅", mine: false },
];

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="brand-gradient inline-flex items-center justify-center rounded-2xl text-white shadow-lg shadow-primary/30"
      style={{ width: size, height: size }}
    >
      <MessageCircle size={size * 0.52} strokeWidth={2.4} />
    </span>
  );
}

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex h-dvh bg-app supports-[height:100svh]:h-svh">
      {/* Brand panel */}
      <div className="relative hidden w-[52%] overflow-hidden border-r border-line lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -top-40 -left-32 h-[480px] w-[480px] rounded-full bg-primary/30 blur-[120px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-[420px] w-[420px] rounded-full bg-accent/15 blur-[120px]" />
        <div className="pointer-events-none absolute top-1/3 left-1/3 h-72 w-72 rounded-full bg-secondary/20 blur-[100px]" />

        <div className="relative flex items-center gap-3">
          <Logo />
          <span className="text-xl font-semibold tracking-tight text-ink">{APP_NAME}</span>
        </div>

        <div className="relative max-w-lg">
          <h2 className="text-4xl leading-tight font-semibold tracking-tight text-ink xl:text-5xl">
            Conversations that feel <span className="text-gradient">effortless</span>.
          </h2>
          <p className="mt-4 text-base text-muted">
            Pinned chats, rich reactions, group spaces and shared media — wrapped in a calm, focused interface.
          </p>

          <div className="mt-10 space-y-3">
            {PREVIEW.map((m, i) => (
              <motion.div
                key={m.text}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.25, type: "spring", damping: 20 }}
                className={`flex items-end gap-2.5 ${m.mine ? "flex-row-reverse" : ""}`}
              >
                <Avatar name={m.name} hue={m.hue} size={32} />
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-lg ${
                    m.mine
                      ? "brand-gradient rounded-br-md text-white"
                      : "rounded-bl-md border border-line bg-elevated text-ink"
                  }`}
                >
                  {m.text}
                  {m.mine && <CheckCheck size={14} className="ml-2 inline text-accent" />}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative flex gap-8 text-sm text-muted">
          <span className="flex items-center gap-2">
            <Zap size={16} className="text-accent" /> Instant & local
          </span>
          <span className="flex items-center gap-2">
            <Lock size={16} className="text-accent" /> Private by design
          </span>
          <span className="flex items-center gap-2">
            <Sparkles size={16} className="text-accent" /> Delightfully fast
          </span>
        </div>
      </div>

      {/* Form */}
      <div className="safe-bottom relative flex flex-1 overflow-y-auto px-5 py-10">
        <div className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full bg-primary/10 blur-[100px] lg:hidden" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative m-auto w-full max-w-[420px]"
        >
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Logo size={36} />
            <span className="text-lg font-semibold text-ink">{APP_NAME}</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
