import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BTN_PRIMARY } from './buttonStyles';
import {
  hasValidationErrors,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/portfolioLogic';
import { portfolioApi } from '../utils/api';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { SocialIcon } from './SocialIcons';

export function Contact() {
  const { data } = usePortfolio();
  const cfg = data.contact_config;
  const socials = data.social_links;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const [values, setValues] = useState<ContactFormValues>({
    fullName: '',
    email: '',
    projectType: cfg.projectTypes[0] || 'Website Development',
    budgetRange: cfg.budgetRanges[1] || cfg.budgetRanges[0] || 'Not sure yet',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      projectType: cfg.projectTypes.includes(prev.projectType)
        ? prev.projectType
        : cfg.projectTypes[0] || prev.projectType,
      budgetRange: cfg.budgetRanges.includes(prev.budgetRange)
        ? prev.budgetRange
        : cfg.budgetRanges[0] || prev.budgetRange,
    }));
  }, [cfg.projectTypes, cfg.budgetRanges]);

  const updateField = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof ContactFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError(null);
    if (submittedMessage) setSubmittedMessage(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setFormError('Please review the highlighted fields before sending.');
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmittedMessage(null);
    setIsSubmitting(true);

    try {
      const response = await portfolioApi.submitContact({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        projectType: values.projectType,
        budgetRange: values.budgetRange,
        message: values.message.trim(),
      });
      setSubmittedMessage(
        response.message || 'Your message has been delivered to the inbox.'
      );
      setValues({
        fullName: '',
        email: '',
        projectType: cfg.projectTypes[0] || '',
        budgetRange: cfg.budgetRanges[1] || cfg.budgetRanges[0] || '',
        message: '',
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to send message right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" ref={ref} className="py-20 sm:py-28">
      <div
        className={`max-w-7xl mx-auto px-5 sm:px-8 reveal-item transition-all duration-500 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-blue-400 mb-3">Contact</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-[-0.02em] leading-[1.12] text-white">
              {cfg.heading}
            </h2>
            <p className="mt-4 text-base text-zinc-400 leading-relaxed max-w-md">
              {cfg.description}
            </p>

            <div className="mt-9 space-y-5 border-t border-white/[0.08] pt-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#101014] border border-white/[0.08] text-blue-400 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Email</p>
                  <a
                    href={`mailto:${cfg.email}`}
                    className="text-sm sm:text-base font-medium text-zinc-100 hover:text-blue-400 transition-colors"
                  >
                    {cfg.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#101014] border border-white/[0.08] text-blue-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Location</p>
                  <p className="text-sm sm:text-base font-medium text-zinc-100">
                    {cfg.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#101014] border border-white/[0.08] text-blue-400 flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Availability</p>
                  <p className="text-sm sm:text-base font-medium text-zinc-100">
                    {cfg.availabilityStatus}
                  </p>
                </div>
              </div>
            </div>

            {socials.length > 0 && (
              <div className="mt-8 pt-6 border-t border-white/[0.08]">
                <p className="text-xs text-zinc-500 mb-3">Social Profiles</p>
                <div className="flex flex-wrap items-center gap-3">
                  {socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#101014] border border-white/[0.08] text-sm text-zinc-300 hover:text-white hover:border-white/[0.2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <SocialIcon id={social.platform} className="w-4 h-4" />
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-[#101014] border border-white/[0.08] p-6 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{formError}</span>
                  </div>
                )}

                {submittedMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="contact-success-banner"
                    className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-200"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <div>
                      <p className="font-medium text-emerald-100">Message sent</p>
                      <p className="text-xs text-emerald-200/80 mt-0.5">
                        {submittedMessage}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-zinc-200 mb-1.5"
                    >
                      {cfg.formLabels.fullName}{' '}
                      <span className="text-blue-400">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Jordan Lee"
                      value={values.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'error-name' : undefined}
                      className={`w-full px-4 py-2.5 rounded-lg bg-[#09090b] border text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                        errors.fullName
                          ? 'border-red-500/60'
                          : 'border-white/[0.12] hover:border-white/[0.22]'
                      }`}
                    />
                    {errors.fullName && (
                      <p id="error-name" className="mt-1.5 text-xs text-red-400">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-zinc-200 mb-1.5"
                    >
                      {cfg.formLabels.email}{' '}
                      <span className="text-blue-400">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="jordan@company.com"
                      value={values.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'error-email' : undefined}
                      className={`w-full px-4 py-2.5 rounded-lg bg-[#09090b] border text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                        errors.email
                          ? 'border-red-500/60'
                          : 'border-white/[0.12] hover:border-white/[0.22]'
                      }`}
                    />
                    {errors.email && (
                      <p id="error-email" className="mt-1.5 text-xs text-red-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-sm font-medium text-zinc-200 mb-1.5"
                    >
                      {cfg.formLabels.projectType}{' '}
                      <span className="text-blue-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="contact-type"
                        name="projectType"
                        value={values.projectType}
                        onChange={(e) => updateField('projectType', e.target.value)}
                        className="w-full appearance-none pl-4 pr-10 py-2.5 rounded-lg bg-[#09090b] border border-white/[0.12] hover:border-white/[0.22] text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                      >
                        {cfg.projectTypes.map((type) => (
                          <option key={type} value={type} className="bg-[#101014]">
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block text-sm font-medium text-zinc-200 mb-1.5"
                    >
                      {cfg.formLabels.budgetRange}
                    </label>
                    <div className="relative">
                      <select
                        id="contact-budget"
                        name="budgetRange"
                        value={values.budgetRange}
                        onChange={(e) => updateField('budgetRange', e.target.value)}
                        className="w-full appearance-none pl-4 pr-10 py-2.5 rounded-lg bg-[#09090b] border border-white/[0.12] hover:border-white/[0.22] text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                      >
                        {cfg.budgetRanges.map((range) => (
                          <option key={range} value={range} className="bg-[#101014]">
                            {range}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-zinc-200 mb-1.5"
                  >
                    {cfg.formLabels.message}{' '}
                    <span className="text-blue-400">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    placeholder="Tell me about your goals, timeline, and anything you'd like to build..."
                    value={values.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'error-message' : undefined}
                    className={`w-full px-4 py-3 rounded-lg bg-[#09090b] border text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-y min-h-[120px] ${
                      errors.message
                        ? 'border-red-500/60'
                        : 'border-white/[0.12] hover:border-white/[0.22]'
                    }`}
                  />
                  {errors.message && (
                    <p id="error-message" className="mt-1.5 text-xs text-red-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`${BTN_PRIMARY} disabled:opacity-60 disabled:cursor-not-allowed`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>{cfg.formLabels.submitButton}</span>
                        <Send className="w-4 h-4" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-zinc-500">
                    Submissions are saved directly to the portfolio inbox.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
