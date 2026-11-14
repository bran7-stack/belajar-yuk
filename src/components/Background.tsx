function Cloud({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`absolute ${className}`}>
      <div className="relative h-8 w-20 rounded-full bg-white/75">
        <span className="absolute -top-4 left-2 h-8 w-8 rounded-full bg-white/75" />
        <span className="absolute -top-6 left-7 h-11 w-11 rounded-full bg-white/75" />
        <span className="absolute -top-3 right-1 h-7 w-7 rounded-full bg-white/75" />
      </div>
    </div>
  );
}

export function Background() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#E8F6FF] via-[#FFF9EE] to-[#FFEFF6]"
    >
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#FFE066] opacity-40 blur-3xl" />
      <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#FFB8D2] opacity-30 blur-3xl" />
      <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#9BD7FF] opacity-30 blur-3xl" />

      <Cloud className="left-[4%] top-[8%] animate-float-slow" />
      <Cloud className="right-[8%] top-[26%] scale-75 animate-float" />
      <Cloud className="bottom-[14%] left-[12%] scale-90 animate-float-slow" />

      <span className="absolute left-[7%] top-[42%] animate-float text-2xl opacity-40">
        ⭐
      </span>
      <span className="absolute right-[6%] top-[58%] animate-float-slow text-2xl opacity-40">
        🌈
      </span>
      <span className="absolute bottom-[8%] right-[10%] animate-float text-xl opacity-30">
        ✨
      </span>
      <span className="absolute left-[16%] top-[72%] animate-float-slow text-xl opacity-30">
        🎈
      </span>
    </div>
  );
}
