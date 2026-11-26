import { BRAND } from "@/data/brand";

/** The only way the name is set on the website, so spelling and treatment stay consistent. */
export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`wordmark ${className}`}>{BRAND.name}</span>;
}
