import Link from "next/link";

type LinkItem = {
  label: string;
  href: string;
};

type FooterLinkGroupProps = {
  title: string;
  items: readonly LinkItem[];
};

export function FooterLinkGroup({ title, items }: FooterLinkGroupProps) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold text-foreground">{title}</p>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
