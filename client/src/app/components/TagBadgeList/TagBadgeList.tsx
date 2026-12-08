import Link from "next/link";
import { getTagStyle } from "@/lib/tagStyles";

type TagBadgeListProps = {
  tags?: string[];
  // Show only the first tags (e.g. 3 on a card); all of them by default
  max?: number;
  className?: string;
};

// Each tag links to the public recipes with that tag (/recipes?tag=...)
export default function TagBadgeList({
  tags = [],
  max,
  className = "",
}: TagBadgeListProps) {
  if (tags.length === 0) return null;

  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {tags.slice(0, max).map((tag) => (
        <li key={tag}>
          <Link
            href={{ pathname: "/recipes", query: { tag } }}
            aria-label={`Recipes tagged ${tag}`}
            // relative z-10: on a card, keeps the tag clickable above the
            // title link that covers the whole card
            className={`relative z-10 inline-block text-xs font-medium px-2.5 py-1 rounded-full border hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 ${getTagStyle(tag)}`}
          >
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
