import AdminShippingZoneForm from '@/components/admin-shipping-zone-form';

type Zone = {
    id: number;
    name: string;
    regions: string[];
    delivery_charge_poysha: number;
    free_shipping_threshold_poysha: number | null;
    is_active: boolean;
};

export default function ShippingZoneEdit({ zone }: { zone: Zone }) {
    return <AdminShippingZoneForm zone={zone} />;
}
