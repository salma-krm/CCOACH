import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { coachService } from '@/services/coach.service';
import { createProgramSchema, type CreateProgramForm } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Plus, Trash2, ArrowLeft, Dumbbell } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect } from 'react';

export function CreateProgramPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const { data: clients = [] } = useQuery({
    queryKey: ['coach', 'clients'],
    queryFn: coachService.getClients,
  });

  const { data: existingProgram, isLoading: programLoading } = useQuery({
    queryKey: ['coach', 'programs', Number(id)],
    queryFn: () => coachService.getProgramById(Number(id)),
    enabled: isEditing,
  });

  const form = useForm<CreateProgramForm>({
    resolver: zodResolver(createProgramSchema) as any,
    defaultValues: {
      name: '',
      description: '',
      durationWeeks: undefined,
      days: [{ dayNumber: 1, name: 'Jour 1', exercises: [{ name: '', setsCount: 3, repsCount: 10 }] }],
    },
  });

  useEffect(() => {
    if (existingProgram) {
      form.reset({
        name: existingProgram.name,
        description: existingProgram.description || '',
        durationWeeks: existingProgram.durationWeeks || existingProgram.durationValue,
        days: existingProgram.days?.map((day) => ({
          dayNumber: day.dayNumber,
          name: day.name || '',
          notes: day.notes || '',
          exercises: day.exercises?.map((ex) => ({
            name: ex.name,
            setsCount: ex.setsCount ?? 3,
            repsCount: ex.repsCount ?? 10,
            durationSeconds: ex.durationSeconds,
            restSeconds: ex.restSeconds,
            orderIndex: ex.orderIndex,
            notes: ex.notes,
          })) || [{ name: '', setsCount: 3, repsCount: 10 }],
        })) || [{ dayNumber: 1, name: 'Jour 1', exercises: [{ name: '', setsCount: 3, repsCount: 10 }] }],
      });
    }
  }, [existingProgram, form]);

  const { fields: dayFields, append: addDay, remove: removeDay } = useFieldArray({
    control: form.control,
    name: 'days',
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateProgramForm) => coachService.createProgram(data),
    onSuccess: () => {
      toast.success('Programme cree !');
      navigate('/coach/programs');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Echec de la creation du programme'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateProgramForm) => coachService.updateProgram(Number(id), data),
    onSuccess: () => {
      toast.success('Programme mis a jour !');
      navigate('/coach/programs');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Echec de la mise a jour'),
  });

  const handleSubmit = (data: CreateProgramForm) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && programLoading) return <PageSkeleton />;

  return (
    <div>
      <PageHeader
        title={isEditing ? 'Modifier le programme' : 'Creer un programme'}
        action={
          <Button variant="outline" onClick={() => navigate('/coach/programs')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Retour
          </Button>
        }
      />

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 max-w-3xl">
        <Card className="bg-card border-border">
          <CardHeader><CardTitle>Details du programme</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nom du programme</Label>
              <Input placeholder="ex. Programme Force Debutant" {...form.register('name')} />
              {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register('description')} />
            </div>
            <div className="space-y-2">
              <Label>Duree (semaines)</Label>
              <Input type="number" className="w-32" {...form.register('durationWeeks')} />
            </div>
            <div className="space-y-2">
              <Label>Assigner a un client (optionnel)</Label>
              <Select
                value={form.watch('clientId')?.toString() ?? ''}
                onValueChange={(val) => form.setValue('clientId', val ? Number(val) : undefined)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Aucun client selectionne" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.firstName} {client.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" /> Jours d'entrainement
            </h2>
            <Button
              type="button"
              variant="outline"
              onClick={() => addDay({ dayNumber: dayFields.length + 1, name: `Jour ${dayFields.length + 1}`, exercises: [{ name: '', setsCount: 3, repsCount: 10 }] })}
            >
              <Plus className="h-4 w-4 mr-2" /> Ajouter un jour
            </Button>
          </div>

          <Accordion multiple defaultValue={[0]} className="space-y-3">
            {dayFields.map((dayField, dayIndex) => (
              <DayBuilder
                key={dayField.id}
                dayIndex={dayIndex}
                form={form}
                onRemove={() => removeDay(dayIndex)}
                canRemove={dayFields.length > 1}
              />
            ))}
          </Accordion>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={isSaving} className="px-8">
            {isSaving ? (isEditing ? 'Mise a jour...' : 'Creation...') : (isEditing ? 'Mettre a jour' : 'Creer le programme')}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate('/coach/programs')}>
            Annuler
          </Button>
        </div>
      </form>
    </div>
  );
}

function DayBuilder({ dayIndex, form, onRemove, canRemove }: { dayIndex: number; form: any; onRemove: () => void; canRemove: boolean }) {
  const { fields: exerciseFields, append: addExercise, remove: removeExercise } = useFieldArray({
    control: form.control,
    name: `days.${dayIndex}.exercises`,
  });

  return (
    <AccordionItem value={`day-${dayIndex}`} className="bg-card border border-border rounded-xl overflow-hidden">
      <AccordionTrigger className="px-4 hover:no-underline">
        <div className="flex items-center gap-3">
          <span className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
            {dayIndex + 1}
          </span>
          <Input
            placeholder="Nom du jour"
            className="max-w-xs"
            {...form.register(`days.${dayIndex}.name`)}
            onClick={(e) => e.stopPropagation()}
          />
          {canRemove && (
            <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={(e) => { e.stopPropagation(); onRemove(); }}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4">
        <div className="space-y-3">
          {exerciseFields.map((exField, exIndex) => (
            <div key={exField.id} className="flex gap-2 items-start bg-muted/30 p-3 rounded-lg">
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="col-span-2 sm:col-span-4">
                  <Input placeholder="Nom de l'exercice" {...form.register(`days.${dayIndex}.exercises.${exIndex}.name`)} />
                </div>
                <Input type="number" placeholder="Series" {...form.register(`days.${dayIndex}.exercises.${exIndex}.setsCount`)} />
                <Input type="number" placeholder="Repetitions" {...form.register(`days.${dayIndex}.exercises.${exIndex}.repsCount`)} />
                <Input type="number" placeholder="Duree (s)" {...form.register(`days.${dayIndex}.exercises.${exIndex}.durationSeconds`)} />
                <Input type="number" placeholder="Repos (s)" {...form.register(`days.${dayIndex}.exercises.${exIndex}.restSeconds`)} />
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive shrink-0 mt-0.5"
                onClick={() => removeExercise(exIndex)}
                disabled={exerciseFields.length === 1}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addExercise({ name: '', setsCount: 3, repsCount: 10 })}
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Ajouter un exercice
          </Button>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
