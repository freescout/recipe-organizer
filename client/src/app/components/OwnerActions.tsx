"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { recipePath } from "@/lib/recipePath";
import { Recipe } from "@/types";

// Edit/Delete controls, shown only to the recipe's owner.
// The server still checks ownership on every PUT/DELETE: hiding the buttons
// is only for a clean UI, not for security.
export default function OwnerActions({ recipe }: { recipe: Recipe }) {
  const { user } = useAuth();

  if (!user || user.id !== recipe.user) return null;

  return (
    <div className="flex justify-center gap-3 mb-6">
      <Link
        href={`${recipePath(recipe)}/edit`}
        className="px-4 py-1.5 text-sm font-medium rounded-full border border-gray-300 text-gray-900 hover:bg-gray-100 transition-colors"
      >
        Edit
      </Link>
    </div>
  );
}
