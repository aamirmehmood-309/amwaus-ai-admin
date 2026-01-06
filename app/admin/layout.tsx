import { AdminShell } from '@/components/AdminShell';
import { FilterProvider } from '@/context/FilterContext';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <FilterProvider>
            <AdminShell>{children}</AdminShell>
        </FilterProvider>
    );
}
