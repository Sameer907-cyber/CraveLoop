"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Crown, Flame, Sparkles, Users } from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  badge: string;
  isLeader: boolean;
  bio: string;
  image: string;
  objectPosition: string;
  glowAccent: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "sameer",
    name: "SAMEER",
    role: "Team Leader",
    badge: "TEAM LEADER",
    isLeader: true,
    bio: "Leading the vision, bringing ideas together, and shaping the CraveLoop experience.",
    image: "/images/team/sameer.jpg",
    objectPosition: "50% 20%",
    glowAccent: "from-[#FF5200]/30 via-[#FFB800]/15 to-transparent",
  },
  {
    id: "kumar-jitin",
    name: "KUMAR JITIN",
    role: "Team Member",
    badge: "TEAM MEMBER",
    isLeader: false,
    bio: "Turning the idea into an experience through collaboration and creative execution.",
    image: "/images/team/kumar-jitin.jpg",
    objectPosition: "50% 15%",
    glowAccent: "from-[#FFB800]/25 via-[#FF5200]/15 to-transparent",
  },
];

function TeamMemberCard({
  member,
  index,
}: {
  member: TeamMember;
  index: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.14, ease: "easeOut" }}
      style={{ perspective: 1000 }}
    >
      <motion.article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[#0E0E14]/90 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-colors duration-300 hover:border-[#FF5200]/50 sm:p-6"
      >
        {/* Subtle hover rim glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[2rem] bg-gradient-to-br from-[#FF5200]/[0.08] via-transparent to-[#FFB800]/[0.06] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Portrait Frame with Soft Backlit Glow */}
        <div className="relative mx-auto w-full overflow-hidden rounded-[1.5rem] border border-white/12 bg-[#08080C] p-1.5 shadow-inner">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-br ${member.glowAccent} opacity-55 blur-2xl transition-opacity duration-500 group-hover:opacity-90`}
          />

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.2rem] bg-[#121219]">
            <img
              src={member.image}
              alt={`${member.name} — ${member.role}, Null&Void`}
              style={{ objectPosition: member.objectPosition }}
              className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                shouldReduceMotion ? "" : "group-hover:scale-[1.04]"
              }`}
            />

            {/* Subtle cinematic bottom edge blend without obscuring face */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#09090D]/90 via-[#09090D]/30 to-transparent" />

            {/* Role Badge */}
            <div className="absolute left-3.5 top-3.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-[0.14em] uppercase backdrop-blur-md shadow-lg ${
                  member.isLeader
                    ? "border-[#FF5200]/60 bg-[#FF5200]/25 text-[#FFB800]"
                    : "border-white/20 bg-black/65 text-zinc-200"
                }`}
              >
                {member.isLeader ? (
                  <Crown className="h-3 w-3 text-[#FFB800]" />
                ) : (
                  <Users className="h-3 w-3 text-[#FF7A00]" />
                )}
                {member.badge}
              </span>
            </div>
          </div>
        </div>

        {/* Member Details */}
        <div className="relative z-10 mt-6 flex flex-1 flex-col">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {member.name}
            </h3>
            <span className="shrink-0 text-xs font-semibold text-[#FF8A4C]">
              {member.role}
            </span>
          </div>

          <div className="mt-3 h-px w-14 bg-gradient-to-r from-[#FF5200] to-[#FFB800]/20 transition-all duration-500 group-hover:w-24" />

          <p className="mt-4 text-sm leading-relaxed text-zinc-300">
            {member.bio}
          </p>
        </div>
      </motion.article>
    </motion.div>
  );
}

export function TeamSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="our-team"
      aria-labelledby="team-section-heading"
      className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:pb-24"
    >
      {/* Subtle Ambient Section Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-8 -z-10 mx-auto h-[420px] max-w-4xl rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,82,0,0.14),rgba(255,184,0,0.06)_45%,transparent_75%)] blur-3xl"
      />

      {/* Floating Decorative Ambient Elements */}
      {!shouldReduceMotion && (
        <>
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -10, 0], opacity: [0.4, 0.75, 0.4] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute left-10 top-16 hidden h-2.5 w-2.5 rounded-full bg-[#FF5200] shadow-[0_0_16px_#FF5200] lg:block"
          />
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, 12, 0], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute right-14 top-28 hidden h-2 w-2 rounded-full bg-[#FFB800] shadow-[0_0_14px_#FFB800] lg:block"
          />
        </>
      )}

      <div className="relative overflow-hidden rounded-[2.25rem] border border-white/[0.08] bg-gradient-to-b from-[#12121A]/90 via-[#0B0B10]/95 to-[#08080C] px-5 py-12 shadow-[0_30px_100px_rgba(0,0,0,0.7)] sm:px-10 sm:py-16 lg:px-14">
        {/* Top Hairline Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#FF5200]/60 to-transparent"
        />

        {/* Header & Team Identity */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5200]/40 bg-[#FF5200]/10 px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#FFB800]" />
            <span className="font-mono-num text-xs font-extrabold tracking-[0.22em] text-[#FF8A4C]">
              NULL&amp;VOID
            </span>
          </div>

          <h2
            id="team-section-heading"
            className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          >
            THE MINDS BEHIND{" "}
            <span className="bg-gradient-to-r from-[#FF5200] via-[#FF8A00] to-[#FFB800] bg-clip-text text-transparent">
              THE CRAVING
            </span>
          </h2>

          <p className="mt-3 font-display text-lg font-semibold text-zinc-200 sm:text-xl">
            Two minds. One vision. A new way to discover food.
          </p>

          <p className="mt-2.5 text-sm text-zinc-400 sm:text-base">
            Building experiences that turn everyday cravings into something
            social.
          </p>
        </motion.div>

        {/* Two Profile Cards */}
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-7 md:grid-cols-2 lg:gap-9">
          {TEAM_MEMBERS.map((member, index) => (
            <TeamMemberCard key={member.id} member={member} index={index} />
          ))}
        </div>

        {/* Closing Brand Statement */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mx-auto mt-14 max-w-2xl border-t border-white/[0.08] pt-10 text-center"
        >
          <p className="font-display text-lg font-semibold leading-relaxed text-zinc-100 sm:text-xl">
            &ldquo;Great ideas start with a craving. Great experiences are built
            together.&rdquo;
          </p>

          <div className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2">
            <Flame className="h-4 w-4 text-[#FF5200]" />
            <span className="font-display text-xs font-extrabold tracking-[0.2em] text-white sm:text-sm">
              NULL&amp;VOID{" "}
              <span className="text-[#FFB800]">×</span>{" "}
              <span className="text-[#FF7A00]">CRAVELOOP</span>
            </span>
          </div>

          <p className="mt-3 text-xs text-zinc-400 sm:text-sm">
            Made with creativity, collaboration, and a little hunger.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
