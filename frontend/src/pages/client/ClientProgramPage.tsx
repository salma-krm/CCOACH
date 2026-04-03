import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientService } from '@/services/client.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ClipboardList, Sparkles, Calendar, Layers, Dumbbell, Timer, RotateCcw, Flame, Beef, Wheat, Droplets } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';

export function ClientProgramPage() {
  const qc = useQueryClient();
  const [durationValue, setDurationValue] = useState(4);
  const [durationUnit, setDurationUnit] = useState<'WEEK' | 'MONTH'>('WEEK');

  const { data: program, isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'program'],
    queryFn: () => clientService.getProgram().catch((e: any) => {
      if (e.response?.status === 404) return null;
      throw e;
    }),
  });

  const autoGenMutation = useMutation({
    mutationFn: () => clientService.autoGenerateProgram({ durationValue, durationUnit }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client', 'program'] });
      toast.success('Programme généré !');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec de la génération du programme'),
  });

  useEffect(() => {
    if (!program) return;
    setDurationValue(program.durationValue || program.durationWeeks || 4);
    setDurationUnit(program.durationUnit || 'WEEK');
  }, [program]);

  if (isLoading) return <PageSkeleton />;
  if (error && (error as any).response?.status !== 404) return <ErrorState onRetry={refetch} />;

  if (!program) {
    return (
      <div>
        <PageHeader title="Mon Programme" />
        <Card className="bg-card border-border mb-6 max-w-xl">
          <CardHeader>
            <CardTitle>Durée souhaitée</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <Label>Valeur</Label>
              <Input
                type="number"
                min={1}
                value={durationValue}
                onChange={(e) => setDurationValue(Math.max(1, Number(e.target.value) || 1))}
                className="w-32"
              />
            </div>
            <div className="space-y-2">
              <Label>Unité</Label>
              <Select value={durationUnit} onValueChange={(v) => setDurationUnit(v as 'WEEK' | 'MONTH')}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Choisir" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WEEK">Semaine</SelectItem>
                  <SelectItem value="MONTH">Mois</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        <EmptyState
          icon={ClipboardList}
          title="Aucun programme"
          description="Générez automatiquement un programme basé sur votre profil, ou demandez à votre coach."
          action={
            <Button onClick={() => autoGenMutation.mutate()} disabled={autoGenMutation.isPending}>
              <Sparkles className="h-4 w-4 mr-2" />
              {autoGenMutation.isPending ? 'Génération...' : 'Générer automatiquement'}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={program.name}
        description={program.description}
        action={
          <Button variant="outline" onClick={() => autoGenMutation.mutate()} disabled={autoGenMutation.isPending}>
            <RotateCcw className="h-4 w-4 mr-2" />
            {autoGenMutation.isPending ? 'Génération...' : 'Régénérer'}
          </Button>
        }
      />

      <Card className="bg-card border-border mb-6 max-w-xl">
        <CardHeader>
          <CardTitle>Durée du programme</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Label>Valeur</Label>
            <Input
              type="number"
              min={1}
              value={durationValue}
              onChange={(e) => setDurationValue(Math.max(1, Number(e.target.value) || 1))}
              className="w-32"
            />
          </div>
          <div className="space-y-2">
            <Label>Unité</Label>
            <Select value={durationUnit} onValueChange={(v) => setDurationUnit(v as 'WEEK' | 'MONTH')}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Choisir" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="WEEK">Semaine</SelectItem>
                <SelectItem value="MONTH">Mois</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 mb-6">
        <Badge variant="outline" className="flex items-center gap-1">
          <Layers className="h-3 w-3" /> {program.days?.length || 0} jours
        </Badge>
        {(program.durationValue || program.durationWeeks) && (
          <Badge variant="outline" className="flex items-center gap-1">
            <Calendar className="h-3 w-3" /> {program.durationValue || program.durationWeeks} {program.durationUnit === 'MONTH' ? 'mois' : 'semaines'}
          </Badge>
        )}
        {program.coachName && (
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
            Coach : {program.coachName}
          </Badge>
        )}
        {program.autoGenerated && (
          <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/20">
            <Sparkles className="h-3 w-3 mr-1" /> Auto-généré
          </Badge>
        )}
      </div>

      <Accordion multiple defaultValue={program.days?.map((_, i) => i) || []} className="space-y-3">
        {program.days?.map((day, dayIdx) => (
          <AccordionItem key={day.id} value={`day-${dayIdx}`} className="bg-card border border-border rounded-xl overflow-hidden">
            <AccordionTrigger className="px-5 hover:no-underline">
              <div className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                  {day.dayNumber}
                </span>
                <div className="text-left">
                  <p className="font-medium">{day.name || `Jour ${day.dayNumber}`}</p>
                  <p className="text-xs text-muted-foreground">{day.exercises?.length || 0} exercices</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-4">
              {day.notes && <p className="text-sm text-muted-foreground mb-3">{day.notes}</p>}
              {(day.targetCalories != null || day.targetProteinGrams != null || day.targetCarbsGrams != null || day.targetFatsGrams != null) && (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 mb-4">
                  {day.targetCalories != null && (
                    <Card className="border-border bg-muted/20">
                      <CardContent className="p-3 flex items-center gap-2">
                        <Flame className="h-4 w-4 text-orange-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Calories</p>
                          <p className="text-sm font-semibold">{day.targetCalories} kcal</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  {day.targetProteinGrams != null && (
                    <Card className="border-border bg-muted/20">
                      <CardContent className="p-3 flex items-center gap-2">
                        <Beef className="h-4 w-4 text-rose-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Protéines</p>
                          <p className="text-sm font-semibold">{day.targetProteinGrams} g</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  {day.targetCarbsGrams != null && (
                    <Card className="border-border bg-muted/20">
                      <CardContent className="p-3 flex items-center gap-2">
                        <Wheat className="h-4 w-4 text-amber-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Glucides</p>
                          <p className="text-sm font-semibold">{day.targetCarbsGrams} g</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  {day.targetFatsGrams != null && (
                    <Card className="border-border bg-muted/20">
                      <CardContent className="p-3 flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-sky-500" />
                        <div>
                          <p className="text-xs text-muted-foreground">Lipides</p>
                          <p className="text-sm font-semibold">{day.targetFatsGrams} g</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
              <div className="space-y-2">
                {day.exercises?.map((exercise, exIdx) => (
                  <div key={exercise.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <span className="h-7 w-7 rounded bg-secondary flex items-center justify-center text-xs font-medium text-muted-foreground">
                      {exIdx + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-sm flex items-center gap-2">
                        <Dumbbell className="h-3.5 w-3.5 text-primary" />
                        {exercise.name}
                      </p>
                      <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                        {exercise.setsCount != null && <span>{exercise.setsCount} séries</span>}
                        {exercise.repsCount != null && <span>{exercise.repsCount} répétitions</span>}
                        {exercise.durationSeconds != null && (
                          <span className="flex items-center gap-1">
                            <Timer className="h-3 w-3" />{exercise.durationSeconds}s
                          </span>
                        )}
                        {exercise.restSeconds != null && <span>Repos : {exercise.restSeconds}s</span>}
                      </div>
                      {exercise.notes && <p className="text-xs text-muted-foreground mt-1 italic">{exercise.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
