import { Form, Head, Link } from '@inertiajs/react';
import { Check, MapPin, Trash2 } from 'lucide-react';
import AddressController from '@/actions/App/Http/Controllers/Customer/AddressController';
import CustomerLayout from '@/components/customer-layout';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Address = {
    id: number;
    label: string | null;
    recipient_name: string;
    phone: string;
    district: string;
    upazila: string;
    area: string;
    postal_code: string | null;
    address: string;
    is_default: boolean;
};

function AddressFields({ address }: { address?: Address }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
                <Label htmlFor={`label-${address?.id ?? 'new'}`}>Label</Label>
                <Input
                    id={`label-${address?.id ?? 'new'}`}
                    name="label"
                    defaultValue={address?.label ?? ''}
                    placeholder="Home, office..."
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`recipient-${address?.id ?? 'new'}`}>
                    Recipient name
                </Label>
                <Input
                    id={`recipient-${address?.id ?? 'new'}`}
                    name="recipient_name"
                    defaultValue={address?.recipient_name}
                    required
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`phone-${address?.id ?? 'new'}`}>
                    Bangladesh phone
                </Label>
                <Input
                    id={`phone-${address?.id ?? 'new'}`}
                    name="phone"
                    type="tel"
                    defaultValue={address?.phone}
                    placeholder="01XXXXXXXXX"
                    required
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`district-${address?.id ?? 'new'}`}>
                    District
                </Label>
                <Input
                    id={`district-${address?.id ?? 'new'}`}
                    name="district"
                    defaultValue={address?.district}
                    required
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`upazila-${address?.id ?? 'new'}`}>
                    Upazila
                </Label>
                <Input
                    id={`upazila-${address?.id ?? 'new'}`}
                    name="upazila"
                    defaultValue={address?.upazila}
                    required
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`area-${address?.id ?? 'new'}`}>Area</Label>
                <Input
                    id={`area-${address?.id ?? 'new'}`}
                    name="area"
                    defaultValue={address?.area}
                    required
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor={`postal-${address?.id ?? 'new'}`}>
                    Postal code
                </Label>
                <Input
                    id={`postal-${address?.id ?? 'new'}`}
                    name="postal_code"
                    defaultValue={address?.postal_code ?? ''}
                />
            </div>
            <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor={`address-${address?.id ?? 'new'}`}>
                    Full delivery address
                </Label>
                <textarea
                    id={`address-${address?.id ?? 'new'}`}
                    name="address"
                    defaultValue={address?.address}
                    required
                    rows={3}
                    className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                    type="checkbox"
                    name="is_default"
                    value="1"
                    defaultChecked={address?.is_default ?? false}
                    className="size-4 accent-[#a7462b]"
                />
                Use as my default address
            </label>
        </div>
    );
}

function AddressForm({ address }: { address?: Address }) {
    const formProps = address
        ? AddressController.update.form(address.id)
        : AddressController.store.form();

    return (
        <Form
            {...formProps}
            className="grid gap-5 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6"
            transform={(data) => ({
                ...data,
                is_default: data.is_default === '1',
            })}
        >
            {({ errors, processing }) => (
                <>
                    <AddressFields address={address} />
                    {Object.entries(errors).map(([field, message]) => (
                        <InputError key={field} message={message} />
                    ))}
                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-full bg-[#4b281f] text-[#fff8e9] hover:bg-[#a7462b]"
                        >
                            {processing
                                ? 'Saving...'
                                : address
                                  ? 'Save address'
                                  : 'Add address'}
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}

export default function AddressesIndex({
    addresses,
}: {
    addresses: Address[];
}) {
    return (
        <CustomerLayout>
            <Head title="Delivery addresses" />
            <div>
                <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                    Your account
                </p>
                <h1 className="mt-2 font-serif text-3xl font-semibold">
                    Delivery addresses
                </h1>
                <p className="mt-2 text-sm text-[#806b58]">
                    Save and manage delivery details for your orders.
                </p>
            </div>

            <section className="mt-7 grid gap-4">
                {addresses.map((address) => (
                    <div key={address.id} className="relative">
                        {address.is_default && (
                            <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-[#edf1e8] px-3 py-1 text-[11px] font-semibold text-[#526a42]">
                                <Check size={13} /> Default
                            </span>
                        )}
                        <AddressForm address={address} />
                        <Link
                            href={AddressController.destroy(address.id)}
                            method="delete"
                            as="button"
                            className="absolute bottom-8 left-5 inline-flex items-center gap-2 text-xs font-semibold text-[#a7462b] hover:underline sm:left-6"
                        >
                            <Trash2 size={14} /> Remove
                        </Link>
                    </div>
                ))}
                {addresses.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#d6c6b0] bg-[#fffdf8] p-6 text-sm text-[#806b58]">
                        <MapPin size={20} className="mb-3 text-[#a7462b]" />
                        You have not saved an address yet.
                    </div>
                )}
            </section>

            <section className="mt-9">
                <h2 className="mb-4 font-serif text-2xl font-semibold">
                    Add a new address
                </h2>
                <AddressForm />
            </section>
        </CustomerLayout>
    );
}
