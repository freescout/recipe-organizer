"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { deleteRecipe } from "@/lib/api";

import { recipePath } from "@/lib/recipePath";
import { Recipe } from "@/types";
import { getErrorMessage } from "@/src/lib/errors";

// Edit/Delete controls, shown only to the recipe's owner.
// The server still checks ownership on every PUT/DELETE: hiding the buttons
// is only for a clean UI, not for security.
export default function OwnerActions({ recipe }: { recipe: Recipe }) {
  const { user } = useAuth();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || user.id !== recipe.user) return null;

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteRecipe(recipe._id);
      router.push("/my-recipes");
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete the recipe."));
      setDeleting(false);
    }
  };

  const buttonClass =
    "px-4 py-1.5 text-sm font-medium rounded-full border transition-colors disabled:opacity-50";

  return (
    <div className="mb-6 text-center">
      {!confirming ? (
        <div className="flex justify-center gap-3">
          <Link
            href={`${recipePath(recipe)}/edit`}
            className={`${buttonClass} border-gray-300 text-gray-900 hover:bg-gray-100`}
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={`${buttonClass} border-red-300 text-red-700 hover:bg-red-50`}
          >
            Delete
          </button>
        </div>
      ) : (
        <div
          role="group"
          aria-label="Confirm deletion"
          className="inline-flex flex-wrap items-center justify-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
        >
          <span className="text-sm text-red-800">
            Delete this recipe? This can&apos;t be undone.
          </span>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className={`${buttonClass} border-red-600 bg-red-600 text-white hover:bg-red-700`}
          >
            {deleting ? "Deleting…" : "Yes, delete"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={deleting}
            className={`${buttonClass} border-gray-300 text-gray-900 hover:bg-white`}
          >
            Cancel
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
