interface LogoProps { className?: string; }
export default function Logo({ className = "h-16 w-auto object-contain select-none" }: LogoProps) {
  return <img src="/brand-placeholder.svg" alt="Logo du projet" draggable={false} className={className} />;
}
