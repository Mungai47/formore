import { notFound } from "next/navigation";
import Storefront from "../../storefront";
import { brandSlug, featuredBrands } from "../../storefront-data";

export function generateStaticParams() {
  return featuredBrands.map((brand) => ({ brand: brandSlug(brand) }));
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand: slug } = await params;
  const brand = featuredBrands.find((item) => brandSlug(item) === slug);

  if (!brand) notFound();

  return <Storefront brand={brand} />;
}
