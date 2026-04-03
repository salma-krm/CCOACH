import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { coachService } from '@/services/coach.service';
import { updateCoachProfileSchema } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { getInitials } from '@/lib/utils';
import type { UpdateCoachProfileRequest } from '@/types';

export function CoachProfilePage() {
  const qc = useQueryClient();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ['coach', 'profile'],
    queryFn: coachService.getProfile,
  });

  const form = useForm({
    resolver: zodResolver(updateCoachProfileSchema),
    values: profile ? {
      specialization: profile.specialization || '',
      bio: profile.bio || '',
      yearsOfExperience: profile.yearsOfExperience || 0,
      certificateUrl: profile.certificateUrl || '',
      phoneNumber: profile.phoneNumber || '',
    } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: UpdateCoachProfileRequest) => coachService.updateProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coach', 'profile'] });
      toast.success('Profil mis à jour');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec de la mise à jour'),
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !profile) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Mon Profil" description="Gérer votre profil coach" />
      <Card className="bg-card border-border max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary/20 text-primary text-xl">
                {getInitials(profile.firstName, profile.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{profile.firstName} {profile.lastName}</CardTitle>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            <div className="space-y-2">
              <Label>Spécialisation</Label>
              <Input {...form.register('specialization')} />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea rows={4} {...form.register('bio')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Années d'expérience</Label>
                <Input type="number" {...form.register('yearsOfExperience')} />
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input {...form.register('phoneNumber')} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>URL du certificat</Label>
              <Input {...form.register('certificateUrl')} />
            </div>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
