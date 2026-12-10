import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, OnboardingLayout, SelectInput, TextInput } from '@/components';
import { onboardingService } from '@/services/onboardingService';
import { useAuthStore } from '@/store/authStore';
import imagePlaceholder from '@/assets/icons/image-placeholder.svg';
import uploadIcon from '@/assets/icons/upload.svg';
import { detailsSchema, fieldErrors, type DetailsFormValues } from '@/validation';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'].map((s) => ({ value: s, label: `${s} employees` }));

export function DetailsStep() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof DetailsFormValues, string>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: draft } = useQuery({
    queryKey: ['onboardingDraft', user?.id],
    queryFn: () => onboardingService.getDraft(user!.id),
    enabled: !!user,
  });

  useEffect(() => {
    if (!draft) return;
    if (draft.location) setLocation(draft.location);
    if (draft.companySize) setCompanySize(draft.companySize);
    if (draft.logoUrl) setLogoPreview(draft.logoUrl);
  }, [draft]);

  const updateDraftMutation = useMutation({
    mutationFn: () =>
      onboardingService.updateDraft(user!.id, {
        location,
        companySize,
        logoUrl: logoPreview ?? undefined,
        step: 3,
      }),
    onSuccess: (updatedDraft) => {
      queryClient.setQueryData(['onboardingDraft', user!.id], updatedDraft);
      navigate('/onboarding/plan');
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setLogoPreview(URL.createObjectURL(file));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = detailsSchema.safeParse({ location, companySize });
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

  function revalidate(next: { location: string; companySize: string }) {
    if (Object.keys(errors).length === 0) return;
    const result = detailsSchema.safeParse(next);
    setErrors(result.success ? {} : fieldErrors(result.error));
  }

  return (
    <OnboardingLayout currentStep={2} onSignOut={handleSignOut}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pb-3">
          <h1 className="text-[32px] font-extrabold tracking-[-0.8px] text-text">Add your company details</h1>
          <p className="text-[15px] text-text-muted">
            A logo and location personalise your workspace and public careers page.
          </p>
        </div>

        <div className="flex items-center gap-4 pb-2">
          <div className="flex size-20 items-center justify-center rounded-xl border border-border bg-surface-tint-2">
            {logoPreview ? (
              <img src={logoPreview} alt="Logo preview" className="size-full rounded-xl object-cover" />
            ) : (
              <img src={imagePlaceholder} alt="" className="size-8" />
            )}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-border px-4 py-2.5 text-sm font-semibold text-text"
          >
            <img src={uploadIcon} alt="" className="size-4" />
            Upload logo
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </div>

        <TextInput
          id="location"
          label="Location"
          placeholder="City, country"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            revalidate({ location: e.target.value, companySize });
          }}
          error={errors.location}
        />
        <SelectInput
          id="companySize"
          label="Company size"
          placeholder="Select company size"
          options={COMPANY_SIZES}
          value={companySize}
          onChange={(e) => {
            setCompanySize(e.target.value);
            revalidate({ location, companySize: e.target.value });
          }}
          error={errors.companySize}
        />

        <div className="flex items-center justify-between pt-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/onboarding/organisation')}>
            Back
          </Button>
          <Button type="submit" loading={updateDraftMutation.isPending}>
            Continue
          </Button>
        </div>
      </form>
    </OnboardingLayout>
  );
}
