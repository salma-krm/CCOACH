import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Shield, ShieldOff, Mail, Phone, Calendar } from 'lucide-react';
import { getInitials, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: user, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'user', id],
    queryFn: () => adminService.getUserById(Number(id)),
  });

  const blockMutation = useMutation({
    mutationFn: () => adminService.blockUser(Number(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'user', id] }); toast.success('Utilisateur bloqué'); },
  });

  const unblockMutation = useMutation({
    mutationFn: () => adminService.unblockUser(Number(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'user', id] }); toast.success('Utilisateur débloqué'); },
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !user) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Détails de l'utilisateur"
        action={
          <Button variant="outline" onClick={() => navigate('/admin/users')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Retour
          </Button>
        }
      />
      <Card className="bg-card border-border max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary/20 text-primary text-xl">
                {getInitials(user.firstName, user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">{user.firstName} {user.lastName}</CardTitle>
              <div className="flex gap-2 mt-1">
                <RoleBadge role={user.role} />
                <StatusBadge status={user.status} />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{user.email}</span>
            </div>
            {user.phoneNumber && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{user.phoneNumber}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Inscrit le {formatDate(user.createdAt)}</span>
            </div>
          </div>
          <div className="flex gap-2 pt-4 border-t border-border">
            {user.status === 'ACTIVE' ? (
              <Button variant="destructive" onClick={() => blockMutation.mutate()} disabled={blockMutation.isPending}>
                <ShieldOff className="h-4 w-4 mr-2" /> Bloquer l'utilisateur
              </Button>
            ) : user.status === 'BLOCKED' ? (
              <Button onClick={() => unblockMutation.mutate()} disabled={unblockMutation.isPending}>
                <Shield className="h-4 w-4 mr-2" /> Débloquer l'utilisateur
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}