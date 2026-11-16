import AdminProductForm from '@/components/admin-product-form';

type Category = { id: number; name: string; name_bn: string | null };

export default function ProductCreate({
    categories,
}: {
    categories: Category[];
}) {
    return <AdminProductForm categories={categories} />;
}
