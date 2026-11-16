import AdminCategoryForm from '@/components/admin-category-form';

type ParentCategory = { id: number; name: string };

export default function CategoryCreate({
    parentCategories,
}: {
    parentCategories: ParentCategory[];
}) {
    return <AdminCategoryForm parentCategories={parentCategories} />;
}
