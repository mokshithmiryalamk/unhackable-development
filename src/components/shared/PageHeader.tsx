interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="border-b border-[#DCEEFF]/12 bg-[#04173A] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.18em] text-[#00C8F5] uppercase">
          {eyebrow}
        </span>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F7FAFF] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#92B2D6]">
          {description}
        </p>
      </div>
    </div>
  );
}
