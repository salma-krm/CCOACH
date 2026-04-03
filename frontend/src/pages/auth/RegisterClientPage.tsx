import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerClientSchema, type RegisterClientForm } from '@/lib/validations';
import { useRegisterClient } from '@/hooks/use-auth';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { FITNESS_GOALS, ACTIVITY_LEVELS } from '@/lib/constants';
import { Dumbbell } from 'lucide-react';

export function RegisterClientPage() {
  const register = useRegisterClient();
  const form = useForm<RegisterClientForm>({
    resolver: zodResolver(registerClientSchema) as any,
    defaultValues: { email: '', password: '', firstName: '', lastName: '' },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Dumbbell className="h-10 w-10 text-primary" />
          <h1 className="text-3xl font-bold">GuideGym</h1>
        </div>
        <Card className="bg-card border-border">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Créer un compte Client</CardTitle>
            <CardDescription>Commencez votre parcours fitness aujourd'hui</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit((data) => register.mutate(data))} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input {...form.register('firstName')} />
                  {form.formState.errors.firstName && <p className="text-sm text-destructive">{form.formState.errors.firstName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input {...form.register('lastName')} />
                  {form.formState.errors.lastName && <p className="text-sm text-destructive">{form.formState.errors.lastName.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" {...form.register('email')} />
                {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Mot de passe</Label>
                <Input type="password" {...form.register('password')} />
                {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
              </div>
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
                <Select onValueChange={(v) => { if (v !== null) form.setValue('fitnessGoal', v as any); }}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un objectif" /></SelectTrigger>
                  <SelectContent>
                    {FITNESS_GOALS.map((g) => <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Niveau d'activité</Label>
                <Select onValueChange={(v) => { if (v !== null) form.setValue('activityLevel', v as any); }}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner un niveau" /></SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_LEVELS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Notes médicales (optionnel)</Label>
                <Textarea {...form.register('medicalNotes')} />
              </div>
              <Button type="submit" className="w-full" disabled={register.isPending}>
                {register.isPending ? 'Création...' : 'Créer un compte'}
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Déjà un compte ? <Link to="/login" className="text-primary hover:underline">Se connecter</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}