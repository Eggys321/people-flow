import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, OnboardingLayout, SelectInput, TextInput } from '@/components';
import { onboardingService } from '@/services/onboardingService';
import { useAuthStore } from '@/store/authStore';
import { fieldErrors, organisationSchema, type OrganisationFormValues } from '@/validation';

const INDUSTRIES = [
  'Technology',
  'Finance',
  'Healthcare',
  'Retail',
  'Manufacturing',
  'Education',
  'Other',
].map((i) => ({ value: i, label: i }));

export function OrganisationStep() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof OrganisationFormValues, string>>>({});

  const { data: draft } = useQuery({
    queryKey: ['onboardingDraft', user?.id],
    queryFn: () => onboardingService.getDraft(user!.id),
    enabled: !!user,
  });

  useEffect(() => {
    if (!draft) return;
    if (draft.name) setName(draft.name);
    if (draft.industry) setIndustry(draft.industry);
  }, [draft]);

  const updateDraftMutation = useMutation({
    mutationFn: () => onboardingService.updateDraft(user!.id, { name, industry, step: 2 }),
    onSuccess: (updatedDraft) => {
      // Sync the cache immediately — otherwise the next step's route guard
      // reads a stale cached draft (still on the old step) and bounces back.
      queryClient.setQueryData(['onboardingDraft', user!.id], updatedDraft);
      navigate('/onboarding/details');
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = organisationSchema.safeParse({ name, industry });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    updateDraftMutation.mutate();
  }

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  function revalidate(next: { name: string; industry: string }) {
    if (Object.keys(errors).length === 0) return;
    const result = organisationSchema.safeParse(next);
    setErrors(result.success ? {} : fieldErrors(result.error));
  }

  return (
    <OnboardingLayout currentStep={1} onSignOut={handleSignOut}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pb-3">
          <h1 className="text-[32px] font-extrabold tracking-[-0.8px] text-text">Set up your organisation</h1>
          <p className="text-[15px] text-text-muted">Tell us about your company. You can change any of this later.</p>
        </div>

        <TextInput
          id="orgName"
          label="Organisation name"
          placeholder="e.g. Tech Studio Ltd"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            revalidate({ name: e.target.value, industry });
          }}
          error={errors.name}
        />
        <SelectInput
          id="industry"
          label="Industry"
          placeholder="Select industry"
          options={INDUSTRIES}
          value={industry}
          onChange={(e) => {
            setIndustry(e.target.value);
            revalidate({ name, industry: e.target.value });
          }}
          error={errors.industry}
        />

        <div className="flex justify-end pt-3">
          <Button type="submit" loading={updateDraftMutation.isPending}>
            Continue
          </Button>
        </div>
      </form>
    </OnboardingLayout>
  );
}
