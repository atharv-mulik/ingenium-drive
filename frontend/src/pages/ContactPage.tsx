import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../services/api';
import { COMPANY_INFO } from '../utils/format';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  company: z.string().optional(),
  enquiryType: z.enum(['SALES', 'TECHNICAL', 'BUSINESS']),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Please enter at least 10 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { enquiryType: 'SALES' },
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await api.post('/contact', values);
      setSubmitted(true);
      reset();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Contact</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-navy-900">Get in Touch with Ingenium Drives</h1>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-steel-200 bg-white p-6 space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-navy-900">Facility Address</p>
                <p className="text-steel-600 mt-1">{COMPANY_INFO.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-navy-900">Phone</p>
                <a href="tel:+917770048249" className="text-brand-600 hover:underline mt-1 block">{COMPANY_INFO.phone}</a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-navy-900">Department Emails</p>
                <p className="text-steel-600">Sales / B2B: <a className="text-brand-600 hover:underline" href={`mailto:${COMPANY_INFO.salesEmail}`}>{COMPANY_INFO.salesEmail}</a></p>
                <p className="text-steel-600">Support: <a className="text-brand-600 hover:underline" href={`mailto:${COMPANY_INFO.supportEmail}`}>{COMPANY_INFO.supportEmail}</a></p>
                <p className="text-steel-600">Purchase: <a className="text-brand-600 hover:underline" href={`mailto:${COMPANY_INFO.purchaseEmail}`}>{COMPANY_INFO.purchaseEmail}</a></p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-steel-200 bg-navy-900 p-6 text-white text-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-brand-400">Location</p>
            <p className="mt-2 font-semibold">MIDC Bhosari Industrial Area, Pune</p>
            <p className="mt-1 text-steel-400">Maharashtra 411026, India</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-steel-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-navy-900 mb-6">Send an Enquiry</h2>
            {submitted && (
              <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Enquiry submitted! Our team will respond shortly.
              </div>
            )}
            {error && (
              <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-steel-600 mb-1">Full Name *</label>
                  <input {...register('name')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-steel-600 mb-1">Email *</label>
                  <input {...register('email')} type="email" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-steel-600 mb-1">Phone</label>
                  <input {...register('phone')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-steel-600 mb-1">Company</label>
                  <input {...register('company')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-steel-600 mb-1">Enquiry Type</label>
                  <select {...register('enquiryType')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm">
                    <option value="SALES">Sales Enquiry</option>
                    <option value="TECHNICAL">Technical Support</option>
                    <option value="BUSINESS">Business / OEM Partnership</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-steel-600 mb-1">Subject *</label>
                  <input {...register('subject')} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
                  {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-steel-600 mb-1">Message *</label>
                <textarea {...register('message')} rows={5} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
                {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-md bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
