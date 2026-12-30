import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ImagePlus, Trash2 } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CONDITIONS, EXCHANGE_TYPES } from '../lib/constants';

const STEPS = ['Basic Info', 'Exchange Details', 'Photos', 'Location & Publish'];

export default function CreateListingPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0],
    condition: 'like-new',
    exchangeType: 'sell',
    price: '',
    rentalDuration: '',
    deposit: '',
    campus: user?.college || 'Greenfield Main Campus',
    pickupLocation: user?.campusLocation || '',
    contactPreference: 'chat',
  });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const addFileList = (selected = []) => {
    const valid = selected.filter((f) => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    if (valid.length < selected.length) {
      toast.error('Only image files under 5MB are accepted.');
    }
    const nextFiles = [...files, ...valid].slice(0, 6);
    setFiles(nextFiles);
    setPreviews(nextFiles.map((f) => URL.createObjectURL(f)));
  };

  const handleFiles = (e) => {
    addFileList(Array.from(e.target.files || []));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    addFileList(Array.from(e.dataTransfer?.files || []));
  };

  const moveFile = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    const nextFiles = [...files];
    [nextFiles[index], nextFiles[target]] = [nextFiles[target], nextFiles[index]];
    setFiles(nextFiles);
    setPreviews(nextFiles.map((f) => URL.createObjectURL(f)));
  };

  const removeFile = (index) => {
    const nextFiles = files.filter((_, i) => i !== index);
    setFiles(nextFiles);
    setPreviews(nextFiles.map((f) => URL.createObjectURL(f)));
  };

  const canNext = () => {
    if (step === 0) return form.title.trim().length >= 3 && form.description.trim().length >= 10;
    if (step === 3) return form.campus.trim().length >= 2 && form.pickupLocation.trim().length >= 2;
    return true;
  };

  const handlePublish = async () => {
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v ?? '')));
      files.forEach((f) => fd.append('images', f));

      const { data } = await api.post('/listings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Listing published to CampusCycle!');
      navigate(`/marketplace/${data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DCE5DE] bg-[#F8FAF7] focus:bg-white focus:border-[#145C45] focus:ring-2 focus:ring-[#145C45]/10 outline-none px-4 py-3 text-sm transition-all';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#20A477] mb-1.5">
          Share on Campus
        </p>
        <h1 className="font-display font-extrabold text-3xl text-[#17221D]">Create a listing</h1>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center justify-between gap-2 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                i <= step ? 'bg-[#145C45]' : 'bg-[#E6ECE7]'
              }`}
            />
            <p className={`text-[11px] font-semibold mt-2 hidden sm:block ${i === step ? 'text-[#145C45]' : 'text-[#78847D]'}`}>
              {i + 1}. {label}
            </p>
          </div>
        ))}
      </div>

      <div className="cc-card rounded-3xl p-6 sm:p-9">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {step === 0 && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Item Title</label>
                  <input
                    value={form.title}
                    onChange={(e) => update('title', e.target.value)}
                    placeholder="e.g. TI-84 Plus CE Graphing Calculator"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Description</label>
                  <textarea
                    rows={5}
                    value={form.description}
                    onChange={(e) => update('description', e.target.value)}
                    placeholder="Include condition details, accessories, edition, and why you're sharing it..."
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Category</label>
                    <select value={form.category} onChange={(e) => update('category', e.target.value)} className={inputClass}>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Condition</label>
                    <select value={form.condition} onChange={(e) => update('condition', e.target.value)} className={inputClass}>
                      {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#17221D] mb-2.5">Exchange Type</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {EXCHANGE_TYPES.map((t) => (
                      <button
                        type="button"
                        key={t.value}
                        onClick={() => update('exchangeType', t.value)}
                        className={`rounded-2xl border p-3.5 text-left transition-all ${
                          form.exchangeType === t.value
                            ? 'bg-[#145C45] text-white border-[#145C45]'
                            : 'bg-[#F8FAF7] text-[#17221D] border-[#DCE5DE] hover:border-[#145C45]'
                        }`}
                      >
                        <p className="font-display font-bold text-sm">{t.label}</p>
                        <p className={`text-[11px] mt-0.5 ${form.exchangeType === t.value ? 'text-white/75' : 'text-[#78847D]'}`}>
                          {t.badge}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {!['donate', 'lend', 'borrow'].includes(form.exchangeType) && (
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1.5">
                      Price ($) {form.exchangeType === 'rent' ? 'per period' : ''}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={(e) => update('price', e.target.value)}
                      placeholder="0"
                      className={inputClass}
                    />
                  </div>
                )}

                {['rent', 'lend', 'borrow'].includes(form.exchangeType) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Duration</label>
                      <input
                        value={form.rentalDuration}
                        onChange={(e) => update('rentalDuration', e.target.value)}
                        placeholder="e.g. Per week, Per semester"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Refundable Deposit ($)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.deposit}
                        onChange={(e) => update('deposit', e.target.value)}
                        placeholder="0"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <label
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 cursor-pointer transition-all text-center ${
                    dragActive
                      ? 'border-[#145C45] bg-[#E8F6F0]/70 scale-[1.01]'
                      : 'border-[#C7D4CB] bg-[#F8FAF7] hover:bg-[#F1F5F2] hover:border-[#145C45]'
                  }`}
                >
                  <ImagePlus className="w-8 h-8 text-[#145C45] mb-2" />
                  <p className="text-sm font-semibold text-[#17221D]">
                    {dragActive ? 'Drop images here!' : 'Drag & drop photos, or click to browse (up to 6)'}
                  </p>
                  <p className="text-xs text-[#78847D] mt-1">JPEG, PNG, WEBP up to 5MB each • First photo is the cover</p>
                  <input type="file" multiple accept="image/*" onChange={handleFiles} className="hidden" />
                </label>

                {previews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {previews.map((src, i) => (
                      <div key={i} className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6ECE7] group bg-[#EEF3EF]">
                        <img src={src} alt={`Upload preview ${i + 1}`} className="w-full h-full object-cover" />
                        {i === 0 && (
                          <span className="absolute top-2 left-2 rounded-full bg-[#145C45]/90 text-[#C8EF87] text-[10px] font-bold px-2 py-0.5 backdrop-blur-sm">
                            Cover
                          </span>
                        )}
                        <div className="absolute bottom-2 left-2 flex items-center gap-1 opacity-95">
                          <button
                            type="button"
                            disabled={i === 0}
                            onClick={() => moveFile(i, -1)}
                            aria-label="Move image left"
                            className="w-6 h-6 rounded-full bg-white/90 text-[#17221D] text-xs font-bold disabled:opacity-35 shadow-sm"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            disabled={i === previews.length - 1}
                            onClick={() => moveFile(i, 1)}
                            aria-label="Move image right"
                            className="w-6 h-6 rounded-full bg-white/90 text-[#17221D] text-xs font-bold disabled:opacity-35 shadow-sm"
                          >
                            →
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(i)}
                          aria-label="Remove image"
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-rose-600 flex items-center justify-center shadow-sm hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Campus</label>
                    <input value={form.campus} onChange={(e) => update('campus', e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#17221D] mb-1.5">Preferred Pickup Location</label>
                    <input
                      value={form.pickupLocation}
                      onChange={(e) => update('pickupLocation', e.target.value)}
                      placeholder="e.g. Central Library Entrance"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F8FAF7] border border-[#E6ECE7] p-5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#20A477]">Listing Preview</p>
                  <p className="font-display font-bold text-lg text-[#17221D]">{form.title || 'Untitled item'}</p>
                  <p className="text-sm text-[#5A6760] line-clamp-2">{form.description}</p>
                  <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                    <span className="rounded-full bg-[#145C45]/10 text-[#145C45] px-2.5 py-0.5 capitalize">{form.exchangeType}</span>
                    <span className="rounded-full bg-white border border-[#E6ECE7] px-2.5 py-0.5">{form.category}</span>
                    <span className="rounded-full bg-white border border-[#E6ECE7] px-2.5 py-0.5">
                      {['donate', 'lend', 'borrow'].includes(form.exchangeType) ? 'Free' : `$${form.price || 0}`}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav Buttons */}
        <div className="flex items-center justify-between pt-8 mt-8 border-t border-[#E6ECE7]">
          <button
            type="button"
            onClick={() => (step > 0 ? setStep(step - 1) : navigate(-1))}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-[#5A6760] hover:bg-[#F3F6F3]"
          >
            <ArrowLeft className="w-4 h-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              disabled={!canNext()}
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#145C45] hover:bg-[#0F4735] disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || !canNext()}
              onClick={handlePublish}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#145C45] hover:bg-[#0F4735] disabled:opacity-50 text-white text-sm font-semibold px-7 py-2.5"
            >
              <Check className="w-4 h-4" />
              {submitting ? 'Publishing...' : 'Publish Listing'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
