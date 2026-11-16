import AdminCategoryForm from '@/components/admin-category-form';

type ParentCategory = { id: number; name: string };
type Category = {
    id: number;
    parent_id: number | null;
    name: string;
    name_bn: string | null;
    slug: string;
    description: string | null;
    description_bn: string | null;
    search_aliases: string[] | null;
    seo_title: string | null;
    seo_description: string | null;
    sort_order: number;
    is_active: boolean;
};

export default function CategoryEdit({
    parentCategories,
    category,
}: {
    parentCategories: ParentCategory[];
    category: Category;
}) {
    return (
        <AdminCategoryForm
            parentCategories={parentCategories}
            category={category}
        />
    );
}
