import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { RecipeInput } from "@/types";

// Units accepted by the server (see server/src/models/Recipe.ts)
const UNITS = [
  "tsp",
  "tbsp",
  "cup",
  "cups",
  "ml",
  "l",
  "fl oz",
  "g",
  "kg",
  "oz",
  "lb",
  "mg",
  "piece",
  "pieces",
  "whole",
  "clove",
  "cloves",
  "pinch",
  "dash",
];

// Same limit as the server (server/src/middlewares/upload.ts)
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

// The shape of the form while the user is typing.
// It differs a bit from RecipeInput: instructions are one text block,
// and empty number inputs come back as NaN.
type RecipeFormValues = {
  title: string;
  ingredients: {
    item: string;
    quantity?: number;
    unit?: string;
    notes?: string;
  }[];
  instructions: string; // one step per line
  prepTime: number;
  cookTime: number;
  servings: number;
  isPublic: boolean;
  tags: string[];
  tagInput?: string;
};

type RecipeFormProps = {
  onSubmit: (data: RecipeInput, image?: File) => void | Promise<void>;
  initialData?: Partial<RecipeInput>;
};

export default function RecipeForm({
  onSubmit,
  initialData = {},
}: RecipeFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RecipeFormValues>({
    defaultValues: {
      title: initialData.title ?? "",
      ingredients: initialData.ingredients?.length
        ? initialData.ingredients
        : [{ item: "", unit: "" }],
      instructions: (initialData.instructions ?? []).join("\n"),
      prepTime: initialData.prepTime,
      cookTime: initialData.cookTime,
      servings: initialData.servings,
      isPublic: initialData.isPublic ?? false,
      tags: initialData.tags ?? [],
      tagInput: "",
    },
  });

  // One row per ingredient, which the user can add or remove
  const { fields, append, remove } = useFieldArray({
    control,
    name: "ingredients",
    rules: {
      validate: (ingredients) =>
        ingredients.some((ing) => ing.item.trim() !== "") ||
        "Add at least one ingredient",
    },
  });

  const addTag = () => {
    const input = (getValues("tagInput") ?? "").trim();
    if (!input) return;
    setValue("tags", [...getValues("tags"), input]);
    setValue("tagInput", "");
  };

  // The photo is kept outside react-hook-form: it is a File, not text,
  // and it is sent in a separate request after the recipe is created.
  const [image, setImage] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Create a temporary local URL to preview the chosen file,
  // and free it when the file changes or the form disappears
  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const clearImage = () => {
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageError(null);

    if (!file) {
      clearImage();
      return;
    }
    if (!file.type.startsWith("image/")) {
      setImageError("Please choose an image file");
      clearImage();
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image must be 5 MB or smaller");
      clearImage();
      return;
    }
    setImage(file);
  };

  // Show the new file if one is chosen, otherwise the recipe's current photo
  const shownImage = previewUrl ?? initialData.imageUrl;

  const tags = watch("tags");

  // Shared rule for the number fields: required, and at least `min`
  const numberRules = (label: string, min: number) => ({
    valueAsNumber: true as const,
    validate: (value: number) => {
      if (Number.isNaN(value)) return `${label} is required`;
      if (value < min) return `${label} must be at least ${min}`;
      return true;
    },
  });

  // Convert the form values into what the API expects
  const submitHandler = (data: RecipeFormValues) => {
    const recipe: RecipeInput = {
      title: data.title.trim(),
      ingredients: data.ingredients
        .filter((ing) => ing.item.trim() !== "")
        .map((ing) => ({
          item: ing.item.trim(),
          quantity: Number.isNaN(ing.quantity) ? undefined : ing.quantity,
          unit: ing.unit || undefined,
          notes: ing.notes || undefined,
        })),
      instructions: data.instructions
        .split("\n")
        .map((step) => step.trim())
        .filter((step) => step !== ""),
      prepTime: data.prepTime,
      cookTime: data.cookTime,
      servings: data.servings,
      isPublic: data.isPublic,
      tags: data.tags,
    };
    return onSubmit(recipe, image ?? undefined);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Title
        </label>
        <input
          id="title"
          {...register("title", {
            validate: (value) => value.trim() !== "" || "Title is required",
            maxLength: { value: 200, message: "Title is too long (max 200)" },
          })}
          aria-invalid={!!errors.title}
          className="w-full border p-2 rounded"
          placeholder="e.g. Margherita pizza"
        />
        <FieldError message={errors.title?.message} />
      </div>

      <div>
        <label htmlFor="image" className="block text-sm font-medium mb-1">
          Photo (optional)
        </label>
        <input
          id="image"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          aria-invalid={!!imageError}
          className="block text-sm file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:text-sm hover:file:bg-gray-200"
        />
        <FieldError message={imageError ?? undefined} />
        {shownImage && (
          <div className="mt-3 flex items-end gap-3">
            {/* A plain <img>: next/image can't display local blob: previews */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shownImage}
              alt="Recipe photo preview"
              className="h-32 w-48 rounded object-cover"
            />
            {image && (
              <button
                type="button"
                onClick={clearImage}
                className="text-sm text-gray-600 underline hover:text-red-600"
              >
                Remove photo
              </button>
            )}
          </div>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium mb-1">Ingredients</legend>
        {fields.map((field, index) => (
          <div key={field.id}>
            <div className="flex gap-2">
              <input
                {...register(`ingredients.${index}.item`)}
                aria-label={`Ingredient ${index + 1} name`}
                placeholder="Ingredient"
                className="border p-2 rounded flex-1"
              />
              <input
                {...register(`ingredients.${index}.quantity`, {
                  valueAsNumber: true,
                  validate: (value, form) => {
                    const unit = form.ingredients[index]?.unit;
                    if (value === undefined || Number.isNaN(value)) {
                      return unit ? "Add a quantity for this unit" : true;
                    }
                    return value >= 0 || "Quantity cannot be negative";
                  },
                })}
                aria-invalid={!!errors.ingredients?.[index]?.quantity}
                aria-label={`Ingredient ${index + 1} quantity`}
                type="number"
                step="any"
                min="0"
                placeholder="Qty"
                className="border p-2 rounded w-20"
              />
              <select
                {...register(`ingredients.${index}.unit`)}
                aria-label={`Ingredient ${index + 1} unit`}
                className="border p-2 rounded"
              >
                <option value="">—</option>
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => remove(index)}
                disabled={fields.length === 1}
                aria-label={`Remove ingredient ${index + 1}`}
                title="Remove ingredient"
                className="p-2 rounded text-gray-500 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-500"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <FieldError
              message={errors.ingredients?.[index]?.quantity?.message}
            />
          </div>
        ))}
        <FieldError message={errors.ingredients?.root?.message} />
        <button
          type="button"
          onClick={() => append({ item: "", unit: "" })}
          className="bg-blue-500 text-white px-4 py-1 rounded"
        >
          Add ingredient
        </button>
      </fieldset>

      <div>
        <label
          htmlFor="instructions"
          className="block text-sm font-medium mb-1"
        >
          Instructions
        </label>
        <textarea
          id="instructions"
          {...register("instructions", {
            validate: (value) =>
              value.split("\n").some((step) => step.trim() !== "") ||
              "Add at least one step",
          })}
          aria-invalid={!!errors.instructions}
          className="w-full border p-2 rounded h-32"
          placeholder="One step per line"
        />
        <FieldError message={errors.instructions?.message} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="prepTime" className="block text-sm font-medium mb-1">
            Prep time (min)
          </label>
          <input
            id="prepTime"
            {...register("prepTime", numberRules("Prep time", 0))}
            aria-invalid={!!errors.prepTime}
            type="number"
            min="0"
            className="w-full border p-2 rounded"
          />
          <FieldError message={errors.prepTime?.message} />
        </div>
        <div>
          <label htmlFor="cookTime" className="block text-sm font-medium mb-1">
            Cook time (min)
          </label>
          <input
            id="cookTime"
            {...register("cookTime", numberRules("Cook time", 0))}
            aria-invalid={!!errors.cookTime}
            type="number"
            min="0"
            className="w-full border p-2 rounded"
          />
          <FieldError message={errors.cookTime?.message} />
        </div>
        <div>
          <label htmlFor="servings" className="block text-sm font-medium mb-1">
            Servings
          </label>
          <input
            id="servings"
            {...register("servings", numberRules("Servings", 1))}
            aria-invalid={!!errors.servings}
            type="number"
            min="1"
            className="w-full border p-2 rounded"
          />
          <FieldError message={errors.servings?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="tagInput" className="block text-sm font-medium mb-1">
          Tags
        </label>
        <div className="flex gap-2 mb-2">
          <input
            id="tagInput"
            {...register("tagInput")}
            placeholder="e.g. vegetarian"
            className="border p-2 flex-1 rounded"
          />
          <button
            type="button"
            onClick={addTag}
            className="bg-green-500 text-white px-4 rounded"
          >
            Add tag
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {tags.map((t, idx) => (
            <span
              key={idx}
              className="bg-amber-100 text-xs text-amber-800 px-2 py-1 rounded"
            >
              #{t}
            </span>
          ))}
        </div>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" {...register("isPublic")} />
        <span className="text-sm">Make this recipe public</span>
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-black text-white px-6 py-2 rounded disabled:opacity-50"
      >
        {isSubmitting ? "Saving…" : "Save recipe"}
      </button>
    </form>
  );
}

// Small red message shown under a field when it is invalid
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-red-600 mt-1">
      {message}
    </p>
  );
}
