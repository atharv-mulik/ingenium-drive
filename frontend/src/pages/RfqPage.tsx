import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, Upload } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, RfqDto } from '../types';
import { useAuthStore } from '../store/useAuthStore';

export default function RfqPage() {
  const [params] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const [contactName, setContactName] = useState(user?.fullName || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [productName, setProductName] = useState(params.get('product') || '');
  const [sku, setSku] = useState(params.get('sku') || '');
  const [quantity, setQuantity] = useState(1);
  const [applicationSummary, setApplicationSummary] = useState('');
  const [technicalRequirements, setTechnicalRequirements] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<RfqDto | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        contactName,
        contactEmail,
        contactPhone,
        companyName,
        applicationSummary,
        technicalRequirements,
        items: productName.trim()
          ? [{ productName: productName.trim(), sku: sku || undefined, quantity, targetSpecs: '' }]
          : [],
      };
      const res = await api.post<ApiResponse<RfqDto>>('/rfqs', payload);
      let rfq = res.data.data;

      if (file) {
        const fd = new FormData();
        fd.append('file', file);
        const up = await api.post<ApiResponse<RfqDto>>(`/rfqs/${rfq.id}/attachment`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        rfq = up.data.data;
      }
      setCreated(rfq);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-brand-600 mb-2">
          <FileText className="h-4 w-4" /> B2B Quotation Management
        </div>
        <h1 className="text-3xl font-bold text-navy-900">Request for Quotation (RFQ)</h1>
        <p className="mt-2 text-sm text-steel-600">
          Submit your product selection, application requirements, and optional drawings (PDF, STEP, STP, DXF, PNG).
        </p>
      </div>

      {created ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
          <h2 className="text-2xl font-bold text-emerald-900">RFQ Submitted Successfully</h2>
          <p className="font-mono text-sm font-semibold text-emerald-800">Reference Number: {created.rfqNumber}</p>
          <p className="text-sm text-emerald-700 max-w-xl mx-auto">
            Our sales engineering team will review your requirements and issue a formal quotation. Signed-in customers
            can track RFQ status and download quotations inside the Customer Portal.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="rounded-xl border border-steel-200 bg-white p-6 sm:p-8 space-y-5">
          {error && <div className="rounded-md bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Contact Name *</label>
              <input required value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Email *</label>
              <input required type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Phone *</label>
              <input required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Company Name</label>
              <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-steel-100 pt-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-steel-600 mb-1">Product / Assembly Interest</label>
              <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. S58 Planetary Gearbox — 10:1" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Quantity</label>
              <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-steel-600 mb-1">SKU (optional)</label>
              <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. ID-GB-S58-10" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm font-mono" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Application Summary *</label>
            <textarea required rows={3} value={applicationSummary} onChange={(e) => setApplicationSummary(e.target.value)} placeholder="Describe the machine, robot, AGV/AMR, or automation line..." className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Technical Requirements</label>
            <textarea rows={3} value={technicalRequirements} onChange={(e) => setTechnicalRequirements(e.target.value)} placeholder="Torque, RPM, voltage, shaft material, mounting constraints, delivery timeline..." className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Upload Drawing / Supporting Document (optional)</label>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-steel-300 bg-steel-50 px-4 py-3 text-sm text-steel-600 hover:border-brand-500">
              <Upload className="h-4 w-4 text-brand-600" />
              <span>{file ? file.name : 'Choose PDF, STEP, STP, DXF, PNG, JPG (max 10 MB)'}</span>
              <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
          </div>

          <button type="submit" disabled={submitting} className="rounded-md bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60">
            {submitting ? 'Submitting RFQ...' : 'Submit Request for Quotation'}
          </button>
        </form>
      )}
    </div>
  );
}
