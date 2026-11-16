import { Head, Link, useForm, useHttp } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { getHttpErrorMessage } from '@/lib/http-response';

type ParentCategory = { id: number; name: string };
type TranslationResponse = {
    message?: string;
    translations?: Record<string, string>;
};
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

export default function AdminCategoryForm({
    parentCategories,
    category,
}: {
    parentCategories: ParentCategory[];
    category?: Category;
}) {
    const form = useForm({
        parent_id: category?.parent_id ?? '',
        name: category?.name ?? '',
        name_bn: category?.name_bn ?? '',
        slug: category?.slug ?? '',
        description: category?.description ?? '',
        description_bn: category?.description_bn ?? '',
        search_aliases: category?.search_aliases ?? [],
        seo_title: category?.seo_title ?? '',
        seo_description: category?.seo_description ?? '',
        sort_order: category?.sort_order ?? 0,
        is_active: category?.is_active ?? true,
    });
    const translationPreview = useHttp<
        { texts: Record<string, string> },
        TranslationResponse
    >(() => ({
        texts: Object.fromEntries(
            Object.entries({
                category_name: form.data.name,
                category_description: form.data.description,
            }).filter(([, value]) => value.trim() !== ''),
        ),
    }));
    const [translationMessage, setTranslationMessage] = useState('');
    const isEditing = category !== undefined;
    const inputClass =
        'h-11 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm focus:border-[#a7462b] focus:ring-2 focus:ring-[#a7462b]/15';
    const textareaClass =
        'min-h-24 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] p-3 text-sm focus:border-[#a7462b] focus:ring-2 focus:ring-[#a7462b]/15';

    function generateBengaliPreview() {
        const texts = Object.fromEntries(
            Object.entries({
                category_name: form.data.name,
                category_description: form.data.description,
            }).filter(([, value]) => value.trim() !== ''),
        );

        if (Object.keys(texts).length === 0) {
            setTranslationMessage(
                'Enter English category text before requesting a translation.',
            );

            return;
        }

        setTranslationMessage('');
        translationPreview.transform(() => ({ texts }));
        void translationPreview.post(Admin.TranslationPreviewController.url(), {
            onSuccess: ({ translations }) => {
                if (translations?.category_name) {
                    form.setData('name_bn', translations.category_name);
                }
                if (translations?.category_description) {
                    form.setData(
                        'description_bn',
                        translations.category_description,
                    );
                }

                setTranslationMessage(
                    'Preview ready. Review and edit the Bengali fields before saving.',
                );
            },
            onHttpException: (response) => {
                setTranslationMessage(
                    getHttpErrorMessage(response.data) ??
                        'Could not generate Bengali translations. Please try again or enter them manually.',
                );
            },
            onNetworkError: () => {
                setTranslationMessage(
                    'The translation service could not be reached. Please try again or enter the Bengali text manually.',
                );
            },
        });
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (category) {
            form.put(Admin.CategoryController.update.url(category.id));

            return;
        }

        form.post(Admin.CategoryController.store.url());
    }

    return (
        <AdminLayout>
            <Head title={isEditing ? 'Edit category' : 'Add category'} />
            <div className="mx-auto max-w-3xl">
                <Link
                    href={Admin.CategoryController.index()}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b] hover:underline"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to categories
                </Link>
                <div className="mt-5">
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Catalog
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        {isEditing ? 'Edit category' : 'Add a category'}
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Set the storefront name, hierarchy, and search metadata.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="mt-6 grid gap-5 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6"
                >
                    {Object.keys(form.errors).length > 0 && (
                        <p
                            role="alert"
                            className="rounded-lg bg-[#fff3ef] p-3 text-sm text-[#873d31]"
                        >
                            {Object.values(form.errors).join(' ')}
                        </p>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-1.5 text-sm font-medium">
                            Category name
                            <input
                                required
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Bengali category name
                            <input
                                required={form.data.is_active}
                                value={form.data.name_bn}
                                onChange={(event) =>
                                    form.setData('name_bn', event.target.value)
                                }
                                placeholder="বাংলা অনুবাদ লিখুন বা AI preview তৈরি করুন"
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            URL slug
                            <input
                                required
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData('slug', event.target.value)
                                }
                                className={inputClass}
                            />
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Parent category
                            <select
                                value={form.data.parent_id}
                                onChange={(event) =>
                                    form.setData(
                                        'parent_id',
                                        event.target.value
                                            ? Number(event.target.value)
                                            : '',
                                    )
                                }
                                className={inputClass}
                            >
                                <option value="">Top level</option>
                                {parentCategories.map((parent) => (
                                    <option key={parent.id} value={parent.id}>
                                        {parent.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="grid gap-1.5 text-sm font-medium">
                            Sort order
                            <input
                                type="number"
                                min={0}
                                value={form.data.sort_order}
                                onChange={(event) =>
                                    form.setData(
                                        'sort_order',
                                        Number(event.target.value),
                                    )
                                }
                                className={inputClass}
                            />
                        </label>
                    </div>
                    <label className="grid gap-1.5 text-sm font-medium">
                        Description
                        <textarea
                            rows={4}
                            value={form.data.description}
                            onChange={(event) =>
                                form.setData('description', event.target.value)
                            }
                            className={textareaClass}
                        />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                        Bengali description
                        <textarea
                            rows={4}
                            value={form.data.description_bn}
                            onChange={(event) =>
                                form.setData(
                                    'description_bn',
                                    event.target.value,
                                )
                            }
                            className={textareaClass}
                        />
                    </label>
                    <div className="grid gap-2 sm:grid-cols-[auto_1fr] sm:items-center">
                        <button
                            type="button"
                            onClick={generateBengaliPreview}
                            disabled={translationPreview.processing}
                            className="min-h-10 rounded-full border border-[#d9cbb8] px-4 text-sm font-semibold text-[#4b281f] hover:border-[#a7462b] disabled:opacity-50"
                        >
                            {translationPreview.processing
                                ? 'Generating preview…'
                                : 'Generate Bengali preview'}
                        </button>
                        {translationMessage && (
                            <p
                                aria-live="polite"
                                className="text-sm text-[#806b58]"
                            >
                                {translationMessage}
                            </p>
                        )}
                    </div>
                    <label className="grid gap-1.5 text-sm font-medium">
                        Search aliases (comma-separated)
                        <textarea
                            rows={2}
                            value={form.data.search_aliases.join(', ')}
                            onChange={(event) =>
                                form.setData(
                                    'search_aliases',
                                    event.target.value
                                        .split(',')
                                        .map((alias) => alias.trim())
                                        .filter(Boolean),
                                )
                            }
                            placeholder="জলপাই, jolpai achar, Indian olive pickle"
                            className={textareaClass}
                        />
                    </label>
                    <details className="rounded-xl border border-[#eee5d8] p-4">
                        <summary className="cursor-pointer text-sm font-semibold">
                            Search engine details
                        </summary>
                        <div className="mt-4 grid gap-4">
                            <label className="grid gap-1.5 text-sm font-medium">
                                SEO title
                                <input
                                    value={form.data.seo_title}
                                    onChange={(event) =>
                                        form.setData(
                                            'seo_title',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                SEO description
                                <textarea
                                    rows={3}
                                    value={form.data.seo_description}
                                    onChange={(event) =>
                                        form.setData(
                                            'seo_description',
                                            event.target.value,
                                        )
                                    }
                                    className={textareaClass}
                                />
                            </label>
                        </div>
                    </details>
                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(event) =>
                                form.setData('is_active', event.target.checked)
                            }
                            className="size-4 accent-[#4b281f]"
                        />
                        Active on the storefront
                    </label>
                    <div className="flex justify-end gap-3">
                        <Link
                            href={Admin.CategoryController.index()}
                            className="inline-flex h-11 items-center rounded-full border border-[#d9cbb8] px-5 text-sm font-semibold"
                        >
                            Cancel
                        </Link>
                        <button
                            disabled={form.processing}
                            className="h-11 rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] disabled:opacity-50"
                        >
                            {form.processing
                                ? 'Saving…'
                                : isEditing
                                  ? 'Save category'
                                  : 'Create category'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
