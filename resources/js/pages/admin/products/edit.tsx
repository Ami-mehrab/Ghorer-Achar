import AdminProductForm from '@/components/admin-product-form';

type Category = { id: number; name: string; name_bn: string | null };
type Product = {
    id: number;
    category_id: number | null;
    name: string;
    name_bn: string | null;
    slug: string;
    sku: string | null;
    status: string;
    short_description: string | null;
    short_description_bn: string | null;
    description: string | null;
    description_bn: string | null;
    ingredients: string | null;
    ingredients_bn: string | null;
    storage_instructions: string | null;
    storage_instructions_bn: string | null;
    seo_title: string | null;
    seo_description: string | null;
    is_featured: boolean;
    variants: {
        id: number;
        name: string;
        size_label: string;
        sku: string;
        weight_grams: number;
        price_poysha: number;
        compare_at_price_poysha: number | null;
        stock_on_hand: number;
        is_active: boolean;
    }[];
    images: { id: number; path: string; alt_text: string | null }[];
    search_aliases: string[] | null;
};

export default function ProductEdit({
    categories,
    product,
}: {
    categories: Category[];
    product: Product;
}) {
    return <AdminProductForm categories={categories} product={product} />;
}
