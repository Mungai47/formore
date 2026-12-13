import Storefront from "../storefront";
import type { Category } from "../storefront-data";

export default function CategoryContent({ category }: { category: Category }) {
  return <Storefront category={category} />;
}
