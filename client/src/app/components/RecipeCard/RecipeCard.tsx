import Image from "next/image";
import RecipeMeta from "../RecipeMeta";
import FavoriteButton from "../FavoriteButton";
import { Recipe } from "@/types";
import { useState } from "react";
import Link from "next/link";
import { getTagStyle } from "@/lib/tagStyles";
import { recipePath } from "@/lib/recipePath";

type RecipeCardProps = {
  recipe: Recipe;
  isFavorited?: boolean;
  onFavoriteChange?: (isFavorited: boolean) => void;
};

export default function RecipeCard({
  recipe,
  isFavorited,
  onFavoriteChange,
}: RecipeCardProps) {
  const {
    title,
    imageUrl,
    prepTime = 0,
    cookTime = 0,
    servings = 1,
    tags = [],
    isPublic,
  } = recipe;
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-red-500">
      <div className="relative w-full aspect-[4/3]">
        <Image
          src={!imageUrl || imgError ? "/images/placeholder.jpg" : imageUrl}
          alt={title}
          fill
          className="object-cover object-top"
          sizes="(max-width: 768px) 100vw, 400px"
          priority={false}
          onError={() => setImgError(true)}
        />
        {!isPublic && (
          <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-medium rounded-full bg-gray-900/80 text-white">
            Private
          </span>
        )}
      </div>
      <div className="p-4">
        <h2 className="text-lg font-medium text-gray-900 leading-snug">
          <Link
            href={recipePath(recipe)}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {title}
          </Link>
        </h2>
        <RecipeMeta
          prepTime={prepTime}
          cookTime={cookTime}
          servings={servings}
        />
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap mt-3 gap-2">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getTagStyle(tag)}`}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {isFavorited !== undefined && (
        <FavoriteButton
          recipeId={recipe._id}
          initialIsFavorited={isFavorited}
          onToggle={onFavoriteChange}
        />
      )}
    </div>
  );
}
