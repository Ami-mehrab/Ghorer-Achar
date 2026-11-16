import CustomerLayout from '@/components/customer-layout';
import SecuritySettings from '@/pages/settings/security';

export default function CustomerSecurity(props: Parameters<typeof SecuritySettings>[0]) {
    return (
        <CustomerLayout>
            <SecuritySettings {...props} />
        </CustomerLayout>
    );
}
