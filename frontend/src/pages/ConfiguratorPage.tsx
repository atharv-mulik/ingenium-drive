import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, ProductCard as ProductCardType } from '../types';
import ProductCard from '../components/ProductCard';

const schema = z.object({
  contactName: z.string().min(2, 'Required'),
  contactEmail: z.string().email('Valid email required'),
  contactPhone: z.string().optional(),
  companyName: z.string().optional(),
  applicationType: z.string().min(2, 'Select an application'),
  requiredLoad: z.string().optional(),
  requiredSpeedRpm: z.string().optional(),
  requiredTorque: z.string().optional(),
  voltage: z.string().optional(),
  preferredGearRatio: z.string().optional(),
  mountingRequirements: z.string().optional(),
  availableSpace: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function ConfiguratorPage() {
  const [result, setResult] = useState<{ submissionId: number; disclaimer: string; referenceProducts: ProductCardType[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { applicationType: 'AMR / AGV Drive' },
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const res = await api.post<ApiResponse<{ submissionId: number; disclaimer: string; referenceProducts: ProductCardType[] }>>(
        '/configurator/submit',
        values
      );
      setResult(res.data.data);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-8">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-brand-600 mb-2">
          <SlidersHorizontal className="h-4 w-4" /> Smart Drive Configurator
        </div>
        <h1 className="text-3xl font-bold text-navy-900">Engineering Requirement Intake</h1>
        <p className="mt-2 text-sm text-steel-600">
          Submit your application parameters for review by our Pune engineering team. We intentionally do not run
          unverified sizing claims—all final motor &amp; gearbox selections are confirmed by engineers.
        </p>
      </div>

      {result ? (
        <div className="space-y-8">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="h-5 w-5" />
              Requirements Submitted (Ref #{result.submissionId})
            </div>
            <p className="mt-2 text-sm text-emerald-700">{result.disclaimer}</p>
          </div>
          <div>
            <h2 className="text-xl font-bold text-navy-900 mb-4">Catalogue Reference Products to Discuss</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {result.referenceProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-steel-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              All technical parameters submitted here are routed to the Ingenium Drives engineering team for validated
              selection and formal quotation.
            </span>
          </div>

          {error && <div className="rounded-md bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Application Type *</label>
              <select {...register('applicationType')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm">
                <option>AMR / AGV Drive</option>
                <option>Mobile Robotics / Competition</option>
                <option>Industrial Automation / SPM</option>
                <option>Conveyor / Material Handling</option>
                <option>Custom Actuator / Rotary Stage</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Supply Voltage</label>
              <select {...register('voltage')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm">
                <option value="">Not sure / Flexible</option>
                <option value="12V">12V DC</option>
                <option value="24V">24V DC</option>
                <option value="48V">48V DC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Required Load / Payload</label>
              <input {...register('requiredLoad')} placeholder="e.g. 50 kg" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Required Output Speed (RPM)</label>
              <input {...register('requiredSpeedRpm')} placeholder="e.g. 200 RPM" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Required Torque</label>
              <input {...register('requiredTorque')} placeholder="e.g. 120 kg-cm" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Preferred Gear Ratio</label>
              <input {...register('preferredGearRatio')} placeholder="e.g. 19:1, 23:1, 10:1" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Mounting Requirements</label>
              <input {...register('mountingRequirements')} placeholder="e.g. Face flange, keyed shaft" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Available Space Envelope</label>
              <input {...register('availableSpace')} placeholder="e.g. 160 × 70 × 70 mm" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="border-t border-steel-200 pt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Contact Name *</label>
              <input {...register('contactName')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
              {errors.contactName && <p className="text-xs text-rose-600 mt-1">{errors.contactName.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Contact Email *</label>
              <input {...register('contactEmail')} type="email" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
              {errors.contactEmail && <p className="text-xs text-rose-600 mt-1">{errors.contactEmail.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Phone</label>
              <input {...register('contactPhone')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Company</label>
              <input {...register('companyName')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Additional Notes</label>
            <textarea {...register('additionalNotes')} rows={3} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting...' : 'Submit for Engineering Review'}
          </button>
        </form>
      )}
    </div>
  );
}
