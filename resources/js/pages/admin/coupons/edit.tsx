import AdminCouponForm from '@/components/admin-coupon-form';

type Coupon = {
    id: number;
    code: string;
    discount_type: string;
    value: number;
    minimum_subtotal_poysha: number;
    usage_limit: number | null;
    starts_at: string | null;
    expires_at: string | null;
    is_active: boolean;
};

export default function CouponEdit({ coupon }: { coupon: Coupon }) {
    return <AdminCouponForm coupon={coupon} />;
}
