import { useState, useRef } from 'react';
import { supabase } from '../../../lib/supabase';
import Icon from '../../../components/Icon';

const GROUP = 'text-[13px] md:text-sm font-semibold text-[#3B3C3C]';
const LABEL = 'block mb-2 lg:mb-1.5 text-xs md:text-[13px] text-[#3B3C3C]';
const FIELD_BASE =
  'w-full px-5 bg-[#F8F8F6] border border-[#E4E2DE] text-[13px] text-[#3B3C3C] placeholder:text-[#BDB9B3] focus:outline-none focus:border-hulma-brown/50 focus:bg-white transition-colors duration-300';
const FIELD = `${FIELD_BASE} h-11 md:h-12 lg:h-11 rounded-full`;

const projectTypes = [
  'Hospitality',
  'Residential',
  'Commercial',
  'Retail',
  'Entertainment',
  'Other',
];

export default function ContactForm() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    projectType: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const formRef = useRef<HTMLFormElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'message' && value.length > 500) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.email || !formData.company || !formData.projectType || !formData.message) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const website = (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
      const { error } = await supabase.functions.invoke('submit-contact', {
        body: { form: 'contact', ...formData, website },
      });

      if (!error) {
        setSubmitStatus('success');
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          company: '',
          projectType: '',
          message: '',
        });
      } else {
        setSubmitStatus('error');
      }
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form ref={formRef} id="contact-form" onSubmit={handleSubmit}>
      {/* Honeypot: hidden from people, filled in by spam bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <h2 className={GROUP}>Your Details</h2>
      <div className="mt-4 lg:mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5 lg:gap-y-3 short:gap-y-2.5">
        <div>
          <label htmlFor="firstName" className={LABEL}>First Name *</label>
          <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required autoComplete="given-name" placeholder="Your First Name" className={FIELD} />
        </div>
        <div>
          <label htmlFor="lastName" className={LABEL}>Last Name</label>
          <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} autoComplete="family-name" placeholder="Your Last Name" className={FIELD} />
        </div>
        <div>
          <label htmlFor="email" className={LABEL}>Email Address *</label>
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" placeholder="your@email.com" className={FIELD} />
        </div>
        <div>
          <label htmlFor="phone" className={LABEL}>Phone Number</label>
          <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} autoComplete="tel" placeholder="+63 912 345 6789" className={FIELD} />
        </div>
      </div>

      <h2 className={`mt-10 lg:mt-6 short:mt-4 ${GROUP}`}>Project Info</h2>
      <div className="mt-4 lg:mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5 lg:gap-y-3 short:gap-y-2.5">
        <div>
          <label htmlFor="company" className={LABEL}>Company / Project Name *</label>
          <input type="text" id="company" name="company" value={formData.company} onChange={handleChange} required autoComplete="organization" placeholder="Your Company or Project" className={FIELD} />
        </div>
        <div>
          <label htmlFor="projectType" className={LABEL}>Project Type *</label>
          <div className="relative">
            <select
              id="projectType"
              name="projectType"
              value={formData.projectType}
              onChange={handleChange}
              required
              className={`${FIELD} pr-12 appearance-none cursor-pointer ${formData.projectType ? '' : 'text-[#BDB9B3]'}`}
            >
              <option value="" disabled>Select Type</option>
              {projectTypes.map((type) => (
                <option key={type} value={type} className="text-[#3B3C3C]">{type}</option>
              ))}
            </select>
            <Icon name="chevron-down" className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-[16px] text-[#3B3C3C]" />
          </div>
        </div>
      </div>

      <h2 className={`mt-10 lg:mt-6 short:mt-4 shorter:hidden ${GROUP}`}>Your Message</h2>
      <div className="mt-4 lg:mt-3 shorter:mt-2.5">
        <label htmlFor="message" className={LABEL}>Message *</label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          maxLength={500}
          rows={3}
          placeholder="Tell us about your project, preferred materials, timeline, and any specific requirements"
          className={`${FIELD_BASE} py-3.5 short:h-[76px] shorter:h-[64px] rounded-[22px] resize-none`}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 lg:mt-4 w-full h-12 rounded-full bg-[#3D3E40] text-white text-[13px] md:text-sm font-medium transition-colors duration-300 hover:bg-hulma-brown cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Icon name="loader" className="text-sm animate-spin" />
            Sending...
          </>
        ) : (
          'Send Message'
        )}
      </button>

      {submitStatus === 'success' && (
        <div role="status" className="mt-4 flex items-center gap-3 px-5 py-4 rounded-2xl bg-green-50 border border-green-200/70">
          <Icon name="check" className="text-lg text-green-600 flex-shrink-0" />
          <p className="text-sm text-green-700">Thank you! We&apos;ll get back to you within 24 hours.</p>
        </div>
      )}
      {submitStatus === 'error' && (
        <div role="alert" className="mt-4 flex items-center gap-3 px-5 py-4 rounded-2xl bg-red-50 border border-red-200/70">
          <Icon name="alert" className="text-lg text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">Something went wrong. Please try again or email us directly.</p>
        </div>
      )}
    </form>
  );
}
