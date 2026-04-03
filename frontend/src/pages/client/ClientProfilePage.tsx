import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { clientService } from '@/services/client.service';
import { updateClientProfileSchema } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FITNESS_GOALS, ACTIVITY_LEVELS } from '@/lib/constants';
import { getInitials } from '@/lib/utils';
import { toast } from 'sonner';
import type { UpdateClientProfileRequest } from '@/types';

export function ClientProfilePage() {
  const qc = useQueryClient();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'profile'],
    queryFn: clientService.getProfile,
  });

  const form = useForm({
    resolver: zodResolver(updateClientProfileSchema),
    values: profile ? {
      weight: profile.weight || undefined,
      height: profile.height || undefined,
      age: profile.age || undefined,
      fitnessGoal: profile.fitnessGoal as any || undefined,
      activityLevel: profile.activityLevel as any || undefined,
      medicalNotes: profile.medicalNotes || '',
      phoneNumber: profile.phoneNumber || '',
    } : undefined,
  });

  const mutation = useMutation({
    mutationFn: (data: UpdateClientProfileRequest) => clientService.updateProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client', 'profile'] });
      toast.success('Profil mis à jour');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec de la mise à jour'),
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !profile) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Mon Profil" description="Mettez à jour vos informations fitness" />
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
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Poids (kg)</Label>
                <Input type="number" step="0.1" {...form.register('weight')} />
              </div>
              <div className="space-y-2">
                <Label>Taille (cm)</Label>
                <Input type="number" step="0.1" {...form.register('height')} />
              </div>
              <div className="space-y-2">
                <Label>Âge</Label>
                <Input type="number" {...form.register('age')} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Objectif fitness</Label>
              <Select value={form.watch('fitnessGoal') || ''} onValueChange={(v) => form.setValue('fitnessGoal', v as any)}>
                <SelectTrigger><SelectValue placeholder="Choisir un objectif" /></SelectTrigger>
                <SelectContent>
                  {FITNESS_GOALS.map((g) => <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Niveau d'activité</Label>
              <Select value={form.watch('activityLevel') || ''} onValueChange={(v) => form.setValue('activityLevel', v as any)}>
                <SelectTrigger><SelectValue placeholder="Choisir un niveau" /></SelectTrigger>
                <SelectContent>
                  {ACTIVITY_LEVELS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input {...form.register('phoneNumber')} />
            </div>
            <div className="space-y-2">
              <Label>Notes médicales</Label>
              <Textarea rows={3} {...form.register('medicalNotes')} />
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