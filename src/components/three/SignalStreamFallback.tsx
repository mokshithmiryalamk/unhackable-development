import type { TrackSlug } from '@/types/portal';

interface SignalStreamFallbackProps {
  activeTrack: TrackSlug;
  viewMode: 'hero' | 'domain';
  theme: 'dark' | 'light';
  className?: string;
}

const ASCII_CORE = `            .:-=+*x#%$&@&$%#x*+=-:.
        .-+*#%@0101%$&@@&$%1010@%#*+-.
      :+x#&@$%x+=-::==++==::-=+x%$@&#x+:
    .+*%@&x+-:  -=+*#%@@%#*+=-  :-+x&@%*+.
   :+%@&+-. :+x#%@01010101@%#x+: .-+&@%+:
  .*@&=:  :+%@&%x+==++++==+x%&@%+:  :=&@*.
  =@#=.  +%@#*=-:=+*#%#%#*+=:-=*#@%+  .=#@=
 :&#=.  =%@*=:.-+x#&@@@@&#x+-. :=*@%=  .=#&:
 =@*:  -%@*- .:+*%@010101@%*+:. -*@%-  :*@=
 =@*:  +@%=  :+*%@&%#**#%@&%*+:  =%@+  :*@=
 :&#=. -%@*: .-+x#%@&%%&@%#x+-. :*@%- .=#&:
  =@#=. +&%+:  :-=*#&@@&#*=-:  :+%&+ .=#@=
  .*@&=: :=#&*=: .-=+xx+=-. :=*&#=: :=&@*.
   :+%@&+-. :=*##x+==++==+x##*=: .-+&@%+:
    .+*%@&x+-:  .:-=++++=-:.  :-+x&@%*+.
      :+x#&@$%x+=-::====::-=+x%$@&#x+:
        .-+*#%@0101%$&@@&$%1010@%#*+-.
            .:-=+*x#%$&@&$%#x*+=-:.`;

/**
 * Lightweight static dense ASCII cyber globe fallback shown on first paint
 * or when Low-Data Mode is active.
 */
export function SignalStreamFallback({
  activeTrack,
  viewMode,
  className = '',
}: SignalStreamFallbackProps) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-end overflow-hidden pr-4 sm:pr-12 ${className}`}
      data-signal-fallback="true"
      data-view-mode={viewMode}
      data-track={activeTrack}
    >
      <pre
        aria-hidden="true"
        className="font-[family-name:var(--font-mono)] text-[9px] leading-[1.12] font-semibold text-[#7DD3FC] opacity-65 select-none sm:text-[11px] -translate-y-4"
      >
        {ASCII_CORE}
      </pre>
    </div>
  );
}
