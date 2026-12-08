import Image from "next/image";
import { Recipe } from "@/types";
import OwnerActions from "./OwnerActions";
import TagBadgeList from "./TagBadgeList";

// The recipe page content. It has no hooks and fetches nothing, so it can be
// used by the server page (public recipes) and by a client component
// (private recipes, fetched with the user's token).
export default function RecipeView({ recipe }: { recipe: Recipe }) {
  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h1 className="text-4xl font-bold text-center uppercase mb-2">
        {recipe.title}
      </h1>

      {!recipe.isPublic && (
        <p className="text-center mb-4">
          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-900/80 text-white">
            Private
          </span>
        </p>
      )}

      <OwnerActions recipe={recipe} />

      <TagBadgeList tags={recipe.tags} className="justify-center mb-6" />

      {/* Info grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 text-center border-y py-4 mb-6">
        <div>
          <div className="text-sm text-gray-500 uppercase">Serves</div>
          <div className="font-semibold">{recipe.servings} servings</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 uppercase">Prep Time</div>
          <div className="font-semibold">{recipe.prepTime} mins</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 uppercase">Cook Time</div>
          <div className="font-semibold">{recipe.cookTime} mins</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 uppercase">Total Time</div>
          <div className="font-semibold">
            {recipe.prepTime + recipe.cookTime} mins
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="relative w-full aspect-video mb-6 rounded-xl overflow-hidden">
        <Image
          src={recipe.imageUrl || "/images/placeholder.jpg"}
          alt={recipe.title}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Ingredients */}
      <h2 className="text-2xl font-bold mb-3">Ingredients</h2>
      <ul className="list-disc list-inside mb-6 text-gray-800 leading-relaxed space-y-1">
        {recipe.ingredients.map((ing, index) => (
          <li key={`${index}-${ing.item}`}>
            {ing.quantity != null && `${ing.quantity} `}
            {ing.unit && `${ing.unit} `}
            {ing.item}
          </li>
        ))}
      </ul>
      {/* Instructions */}
      <h2 className="text-2xl font-bold mb-3">Instructions</h2>
      <ol className="list-decimal list-inside space-y-2 text-gray-800 leading-relaxed">
        {recipe.instructions.map((step, index) => (
          <li key={`${index}-${step}`}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
