import Form from "next/form";

type SearchBoxProps = {
  // Page the search goes to, e.g. "/recipes"
  action: string;
  // Current search, to show it in the input
  defaultValue?: string;
  // Current tag filter, kept when searching an ingredient
  tag?: string;
};

// A GET form: submitting it navigates to `${action}?ingredient=<text>`,
// so the search lives in the URL (shareable, survives a reload)
export default function SearchBox({
  action,
  defaultValue = "",
  tag = "",
}: SearchBoxProps) {
  return (
    <Form action={action} role="search" className="flex gap-2 max-w-xl mx-auto">
      <label htmlFor="ingredient-search" className="sr-only">
        Search by ingredient
      </label>
      <input
        id="ingredient-search"
        type="search"
        name="ingredient"
        defaultValue={defaultValue}
        placeholder="Search by ingredient, e.g. garlic"
        maxLength={100}
        className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
      />
      {/* A GET form only sends its own fields: without this, searching an
          ingredient on /recipes?tag=dinner would drop the tag */}
      {tag && <input type="hidden" name="tag" value={tag} />}
      <button
        type="submit"
        className="px-4 py-2 text-sm font-medium rounded-full bg-gray-900 text-white hover:bg-gray-700 transition-colors"
      >
        Search
      </button>
    </Form>
  );
}
