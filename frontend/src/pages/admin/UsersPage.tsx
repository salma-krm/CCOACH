import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { adminService } from '@/services/admin.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';
import { useDebounce } from '@/hooks/use-debounce';
import { formatDate } from '@/lib/utils';
import { USER_ROLES, USER_STATUSES } from '@/lib/constants';
import { toast } from 'sonner';
import { ShieldOff, Shield } from 'lucide-react';
import type { UserResponse } from '@/types';

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const debouncedSearch = useDebounce(search);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: users = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'users', roleFilter, statusFilter],
    queryFn: () => adminService.getUsers(
      roleFilter !== 'all' ? roleFilter : undefined,
      statusFilter !== 'all' ? statusFilter : undefined
    ),
  });

  const blockMutation = useMutation({
    mutationFn: (id: number) => adminService.blockUser(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); toast.success('Utilisateur bloqué'); },
  });

  const unblockMutation = useMutation({
    mutationFn: (id: number) => adminService.unblockUser(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); toast.success('Utilisateur débloqué'); },
  });

  const filtered = users.filter((u) =>
    !debouncedSearch || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const columns: Column<UserResponse>[] = [
    { header: 'Nom', accessor: (r) => `${r.firstName} ${r.lastName}` },
    { header: 'Email', accessor: 'email' },
    { header: 'Rôle', accessor: (r) => <RoleBadge role={r.role} /> },
    { header: 'Statut', accessor: (r) => <StatusBadge status={r.status} /> },
    { header: 'Inscrit le', accessor: (r) => formatDate(r.createdAt) },
    {
      header: 'Actions',
      accessor: (r) => (
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          {r.status === 'ACTIVE' ? (
            <Button size="sm" variant="outline" className="text-destructive" onClick={() => blockMutation.mutate(r.id)}>
              <ShieldOff className="h-3 w-3 mr-1" /> Bloquer
            </Button>
          ) : r.status === 'BLOCKED' ? (
            <Button size="sm" variant="outline" className="text-green-500" onClick={() => unblockMutation.mutate(r.id)}>
              <Shield className="h-3 w-3 mr-1" /> Débloquer
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  if (isLoading) return <><PageHeader title="Utilisateurs" /><TableSkeleton /></>;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Utilisateurs" description={`${users.length} utilisateurs au total`} />
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher des utilisateurs..."
        filters={[
          { value: roleFilter, onChange: setRoleFilter, options: [...USER_ROLES], placeholder: 'Rôle' },
          { value: statusFilter, onChange: setStatusFilter, options: [...USER_STATUSES], placeholder: 'Statut' },
        ]}
      />
      <DataTable columns={columns} data={filtered} onRowClick={(r) => navigate(`/admin/users/${r.id}`)} />
    </div>
  );
}