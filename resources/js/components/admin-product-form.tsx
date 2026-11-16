import { Head, Link, useForm, useHttp } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ArrowLeft, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { getHttpErrorMessage } from '@/lib/http-response';
import { productImageUrl } from '@/lib/product-image';

type Category = { id: number; name: string; name_bn: string | null };
type TranslationResponse = {
    message?: string;
    translations?: Record<string, string>;
};
type Variant = {
    id?: number;
    name: string;
    size_label: string;
    sku: string;
    weight_grams: number;
    price_poysha: number;
    compare_at_price_poysha: number | null;
    stock_on_hand: number;
    is_active: boolean;
};
type ProductImage = {
    id: number;
    path: string;
    alt_text: string | null;
};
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
    variants: Variant[];
    images: ProductImage[];
    catalog_metadata?: { is_demo_data?: boolean } | null;
    search_aliases: string[] | null;
};

function blankVariant(sizeLabel: string, weightGrams: number): Variant {
    return {
        name: sizeLabel,
        size_label: sizeLabel,
        sku: '',
        weight_grams: weightGrams,
        price_poysha: 0,
        compare_at_price_poysha: null,
        stock_on_hand: 0,
        is_active: true,
    };
}

function ErrorSummary({ errors }: { errors: Record<string, string> }) {
    const messages = Object.entries(errors);

    if (messages.length === 0) {
        return null;
    }

    return (
        <div
            role="alert"
            className="rounded-xl border border-[#e6b8ad] bg-[#fff3ef] p-4 text-sm text-[#873d31]"
        >
            <p className="font-semibold">
                Please review the highlighted fields.
            </p>
            <ul className="mt-2 grid gap-1">
                {messages.map(([field, message]) => (
                    <li key={field}>{message}</li>
                ))}
            </ul>
        </div>
    );
}

export default function AdminProductForm({
    categories,
    product,
}: {
    categories: Category[];
    product?: Product;
}) {
    const form = useForm({
        category_id: product?.category_id ?? '',
        name: product?.name ?? '',
        name_bn: product?.name_bn ?? '',
        slug: product?.slug ?? '',
        sku: product?.sku ?? '',
        status: product?.status ?? 'draft',
        short_description: product?.short_description ?? '',
        short_description_bn: product?.short_description_bn ?? '',
        description: product?.description ?? '',
        description_bn: product?.description_bn ?? '',
        ingredients: product?.ingredients ?? '',
        ingredients_bn: product?.ingredients_bn ?? '',
        storage_instructions: product?.storage_instructions ?? '',
        storage_instructions_bn: product?.storage_instructions_bn ?? '',
        seo_title: product?.seo_title ?? '',
        seo_description: product?.seo_description ?? '',
        is_featured: product?.is_featured ?? false,
        search_aliases: product?.search_aliases ?? [],
        variants: product?.variants ?? [blankVariant('250g', 250)],
        images: [] as File[],
    });
    const translationPreview = useHttp<
        { texts: Record<string, string> },
        TranslationResponse
    >(() => ({
        texts: Object.fromEntries(
            Object.entries({
                name: form.data.name,
                short_description: form.data.short_description,
                description: form.data.description,
                ingredients: form.data.ingredients,
                storage_instructions: form.data.storage_instructions,
            }).filter(([, value]) => value.trim() !== ''),
        ),
    }));
    const [translationMessage, setTranslationMessage] = useState('');
    const imageRemovalForm = useForm({});
    const isEditing = product !== undefined;
    const inputClass =
        'h-11 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm text-[#34241c] placeholder:text-[#806b58] focus:border-[#a7462b] focus:ring-2 focus:ring-[#a7462b]/15';
    const textareaClass =
        'min-h-24 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] p-3 text-sm text-[#34241c] placeholder:text-[#806b58] focus:border-[#a7462b] focus:ring-2 focus:ring-[#a7462b]/15';

    function generateBengaliPreview() {
        const texts = Object.fromEntries(
            Object.entries({
                name: form.data.name,
                short_description: form.data.short_description,
                description: form.data.description,
                ingredients: form.data.ingredients,
                storage_instructions: form.data.storage_instructions,
            }).filter(([, value]) => value.trim() !== ''),
        );

        if (Object.keys(texts).length === 0) {
            setTranslationMessage(
                'Enter English product text before requesting a translation.',
            );

            return;
        }

        setTranslationMessage('');
        translationPreview.transform(() => ({ texts }));
        void translationPreview.post(Admin.TranslationPreviewController.url(), {
            onSuccess: ({ translations }) => {
                if (translations?.name) {
                    form.setData('name_bn', translations.name);
                }
                if (translations?.short_description) {
                    form.setData(
                        'short_description_bn',
                        translations.short_description,
                    );
                }
                if (translations?.description) {
                    form.setData('description_bn', translations.description);
                }
                if (translations?.ingredients) {
                    form.setData('ingredients_bn', translations.ingredients);
                }
                if (translations?.storage_instructions) {
                    form.setData(
                        'storage_instructions_bn',
                        translations.storage_instructions,
                    );
                }

                setTranslationMessage(
                    'Preview ready. Review and edit every Bengali field before saving.',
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
        const options = { forceFormData: true };

        if (product) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(Admin.ProductController.update.url(product.id), options);

            return;
        }

        form.post(Admin.ProductController.store.url(), options);
    }

    function updateVariant(index: number, patch: Partial<Variant>) {
        form.setData(
            'variants',
            form.data.variants.map((variant, variantIndex) =>
                variantIndex === index ? { ...variant, ...patch } : variant,
            ),
        );
    }

    function removeImage(image: ProductImage) {
        if (
            product &&
            window.confirm(`Remove this image from ${product.name}?`)
        ) {
            imageRemovalForm.delete(
                Admin.ProductController.destroyImage.url({
                    product: product.id,
                    image: image.id,
                }),
                { preserveScroll: true },
            );
        }
    }

    return (
        <AdminLayout>
            <Head title={isEditing ? `Edit ${product.name}` : 'Add product'} />
            <div className="mx-auto max-w-5xl">
                <Link
                    href={Admin.ProductController.index()}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b] hover:underline"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Back to products
                </Link>
                <div className="mt-5">
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Catalog
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        {isEditing ? 'Edit product' : 'Add a product'}
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Keep product details, package sizes, stock, and search
                        metadata together here.
                    </p>
                </div>

                <form onSubmit={submit} className="mt-6 grid gap-5">
                    <ErrorSummary errors={form.errors} />

                    <section className="grid gap-4 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                        <div>
                            <h2 className="font-serif text-xl font-semibold">
                                Product details
                            </h2>
                            <p className="mt-1 text-sm text-[#806b58]">
                                Name, category, visibility, and product copy.
                            </p>
                        </div>
                        {product?.catalog_metadata?.is_demo_data && (
                            <p className="rounded-lg border border-[#e4c98f] bg-[#fff7df] p-3 text-sm text-[#76551e]">
                                Demo record: price, stock, weight, ingredient
                                examples, and illustration are placeholders.
                                Verify them before publishing.
                            </p>
                        )}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-1.5 text-sm font-medium">
                                Product name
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
                                URL slug
                                <input
                                    value={form.data.slug}
                                    onChange={(event) =>
                                        form.setData('slug', event.target.value)
                                    }
                                    placeholder="Auto-generated if blank"
                                    className={inputClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Product SKU
                                <input
                                    value={form.data.sku}
                                    onChange={(event) =>
                                        form.setData('sku', event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Category
                                <select
                                    value={form.data.category_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'category_id',
                                            event.target.value
                                                ? Number(event.target.value)
                                                : '',
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="">No category</option>
                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                            {category.name_bn
                                                ? ` · ${category.name_bn}`
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Publication status
                                <select
                                    value={form.data.status}
                                    onChange={(event) =>
                                        form.setData(
                                            'status',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </label>
                            <label className="flex items-center gap-3 self-end rounded-lg border border-[#e4dac9] px-3 py-3 text-sm">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_featured}
                                    onChange={(event) =>
                                        form.setData(
                                            'is_featured',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 accent-[#4b281f]"
                                />
                                Feature this product
                            </label>
                        </div>
                        <div className="grid gap-4">
                            <label className="grid gap-1.5 text-sm font-medium">
                                Bengali product name
                                <input
                                    required={form.data.status === 'published'}
                                    value={form.data.name_bn}
                                    onChange={(event) =>
                                        form.setData(
                                            'name_bn',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="বাংলা অনুবাদ লিখুন বা AI preview তৈরি করুন"
                                    className={inputClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Short description
                                <textarea
                                    rows={2}
                                    value={form.data.short_description}
                                    onChange={(event) =>
                                        form.setData(
                                            'short_description',
                                            event.target.value,
                                        )
                                    }
                                    className={textareaClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Bengali short description
                                <textarea
                                    rows={2}
                                    value={form.data.short_description_bn}
                                    onChange={(event) =>
                                        form.setData(
                                            'short_description_bn',
                                            event.target.value,
                                        )
                                    }
                                    className={textareaClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Full description
                                <textarea
                                    rows={5}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    className={textareaClass}
                                />
                            </label>
                            <label className="grid gap-1.5 text-sm font-medium">
                                Bengali full description
                                <textarea
                                    rows={5}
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
                                    placeholder="aam jhal, mango pickle, ঝাল আম"
                                    className={textareaClass}
                                />
                            </label>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="grid gap-1.5 text-sm font-medium">
                                    Ingredients
                                    <textarea
                                        rows={3}
                                        value={form.data.ingredients}
                                        onChange={(event) =>
                                            form.setData(
                                                'ingredients',
                                                event.target.value,
                                            )
                                        }
                                        className={textareaClass}
                                    />
                                </label>
                                <label className="grid gap-1.5 text-sm font-medium">
                                    Bengali ingredients
                                    <textarea
                                        rows={3}
                                        value={form.data.ingredients_bn}
                                        onChange={(event) =>
                                            form.setData(
                                                'ingredients_bn',
                                                event.target.value,
                                            )
                                        }
                                        className={textareaClass}
                                    />
                                </label>
                                <label className="grid gap-1.5 text-sm font-medium">
                                    Storage instructions
                                    <textarea
                                        rows={3}
                                        value={form.data.storage_instructions}
                                        onChange={(event) =>
                                            form.setData(
                                                'storage_instructions',
                                                event.target.value,
                                            )
                                        }
                                        className={textareaClass}
                                    />
                                </label>
                                <label className="grid gap-1.5 text-sm font-medium">
                                    Bengali storage instructions
                                    <textarea
                                        rows={3}
                                        value={
                                            form.data.storage_instructions_bn
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                'storage_instructions_bn',
                                                event.target.value,
                                            )
                                        }
                                        className={textareaClass}
                                    />
                                </label>
                            </div>
                        </div>
                    </section>

                    <section className="grid gap-4 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="font-serif text-xl font-semibold">
                                    Package variants
                                </h2>
                                <p className="mt-1 text-sm text-[#806b58]">
                                    Set each package price and its stock
                                    separately.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    form.setData('variants', [
                                        ...form.data.variants,
                                        blankVariant('500g', 500),
                                    ])
                                }
                                disabled={form.data.variants.length >= 20}
                                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#d9cbb8] px-4 text-sm font-semibold hover:border-[#a7462b] disabled:opacity-50"
                            >
                                <Plus aria-hidden="true" className="size-4" />
                                Add size
                            </button>
                        </div>

                        <div className="grid gap-4">
                            {form.data.variants.map((variant, index) => (
                                <fieldset
                                    key={variant.id ?? `new-${index}`}
                                    className="grid gap-3 rounded-xl border border-[#eee5d8] bg-[#fbf8f1] p-4"
                                >
                                    <legend className="px-2 text-sm font-semibold">
                                        {variant.size_label ||
                                            `Variant ${index + 1}`}
                                    </legend>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Variant name
                                            <input
                                                required
                                                value={variant.name}
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        name: event.target
                                                            .value,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Size label
                                            <input
                                                required
                                                value={variant.size_label}
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        size_label:
                                                            event.target.value,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            SKU
                                            <input
                                                required
                                                value={variant.sku}
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        sku: event.target.value,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Weight (grams)
                                            <input
                                                type="number"
                                                min={1}
                                                required
                                                value={variant.weight_grams}
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        weight_grams: Number(
                                                            event.target.value,
                                                        ),
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Price (poisha)
                                            <input
                                                type="number"
                                                min={1}
                                                required
                                                value={
                                                    variant.price_poysha || ''
                                                }
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        price_poysha: Number(
                                                            event.target.value,
                                                        ),
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Compare-at price (poisha)
                                            <input
                                                type="number"
                                                min={1}
                                                value={
                                                    variant.compare_at_price_poysha ??
                                                    ''
                                                }
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        compare_at_price_poysha:
                                                            event.target.value
                                                                ? Number(
                                                                      event
                                                                          .target
                                                                          .value,
                                                                  )
                                                                : null,
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-1.5 text-xs font-medium">
                                            Stock on hand
                                            <input
                                                type="number"
                                                min={variant.id ? 0 : 0}
                                                required
                                                value={variant.stock_on_hand}
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        stock_on_hand: Number(
                                                            event.target.value,
                                                        ),
                                                    })
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="flex items-center gap-2 self-end rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 py-3 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={variant.is_active}
                                                onChange={(event) =>
                                                    updateVariant(index, {
                                                        is_active:
                                                            event.target
                                                                .checked,
                                                    })
                                                }
                                                className="size-4 accent-[#4b281f]"
                                            />
                                            Available for sale
                                        </label>
                                    </div>
                                    {variant.id ? (
                                        <p className="text-xs text-[#806b58]">
                                            Saved variants stay in the catalog
                                            history; turn off availability to
                                            stop sales.
                                        </p>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                form.setData(
                                                    'variants',
                                                    form.data.variants.filter(
                                                        (_, variantIndex) =>
                                                            variantIndex !==
                                                            index,
                                                    ),
                                                )
                                            }
                                            disabled={
                                                form.data.variants.length <= 1
                                            }
                                            className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-[#98513f] disabled:opacity-40"
                                        >
                                            <Trash2
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            Remove new size
                                        </button>
                                    )}
                                    {Object.entries(form.errors)
                                        .filter(([field]) =>
                                            field.startsWith(
                                                `variants.${index}.`,
                                            ),
                                        )
                                        .map(([field, message]) => (
                                            <p
                                                key={field}
                                                className="text-xs text-[#873d31]"
                                            >
                                                {message}
                                            </p>
                                        ))}
                                </fieldset>
                            ))}
                        </div>
                    </section>

                    <section className="grid gap-4 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                        <div>
                            <h2 className="font-serif text-xl font-semibold">
                                Product gallery
                            </h2>
                            <p className="mt-1 text-sm text-[#806b58]">
                                Select up to 10 JPG, PNG, or WebP images, up to
                                4 MB each.
                            </p>
                        </div>
                        {product && product.images.length > 0 && (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {product.images.map((image) => (
                                    <div
                                        key={image.id}
                                        className="relative overflow-hidden rounded-xl border border-[#e4dac9]"
                                    >
                                        <img
                                            src={productImageUrl(image.path)}
                                            alt={image.alt_text ?? product.name}
                                            className="aspect-square w-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(image)}
                                            aria-label="Remove image"
                                            className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-[#fffdf8]/95 text-[#873d31] shadow"
                                        >
                                            <X
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#c7b8a4] bg-[#fbf8f1] px-4 py-5 text-center text-sm text-[#59483a] hover:border-[#a7462b]">
                            <Upload
                                aria-hidden="true"
                                className="size-5 text-[#a7462b]"
                            />
                            <span>Select product images</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                disabled={form.processing}
                                onChange={(event) =>
                                    form.setData(
                                        'images',
                                        Array.from(event.target.files ?? []),
                                    )
                                }
                                className="sr-only"
                            />
                        </label>
                        {form.data.images.length > 0 && (
                            <div className="grid gap-2">
                                <p className="text-xs text-[#806b58]">
                                    {form.data.images.length} new image(s)
                                    selected
                                </p>
                                <ul className="grid gap-1">
                                    {form.data.images.map((image, index) => (
                                        <li
                                            key={`${image.name}-${image.lastModified}-${index}`}
                                            className="truncate text-xs text-[#59483a]"
                                        >
                                            {image.name} ·{' '}
                                            {Math.max(
                                                1,
                                                Math.ceil(image.size / 1024),
                                            )}{' '}
                                            KB
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {form.progress && (
                            <div
                                aria-live="polite"
                                className="grid gap-1.5 text-xs text-[#59483a]"
                            >
                                <span>
                                    Uploading images ·{' '}
                                    {form.progress.percentage}%
                                </span>
                                <progress
                                    aria-label="Product image upload progress"
                                    className="h-2 w-full accent-[#4b281f]"
                                    max={100}
                                    value={form.progress.percentage}
                                />
                            </div>
                        )}
                    </section>

                    <details className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                        <summary className="cursor-pointer font-serif text-xl font-semibold">
                            Search engine details
                        </summary>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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

                    <div className="flex flex-wrap justify-end gap-3">
                        <Link
                            href={Admin.ProductController.index()}
                            className="inline-flex h-11 items-center rounded-full border border-[#d9cbb8] px-5 text-sm font-semibold hover:bg-[#f1e9db]"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex h-11 items-center justify-center rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] disabled:opacity-50"
                        >
                            {form.processing
                                ? 'Saving…'
                                : isEditing
                                  ? 'Save product'
                                  : 'Create product'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
