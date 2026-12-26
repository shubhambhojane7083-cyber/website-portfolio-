import type { ProjectCategory, ProjectItem } from '../data/portfolioData';

export interface ContactFormValues {
  fullName: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
}

export interface ContactFormErrors {
  fullName?: string;
  email?: string;
  projectType?: string;
  message?: string;
}

export function filterProjects(
  projects: ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getProjectCategoryCounts(
  projects: ProjectItem[]
): Record<ProjectCategory, number> {
  return projects.reduce<Record<ProjectCategory, number>>(
    (counts, project) => {
      counts.All += 1;
      counts[project.category] += 1;
      return counts;
    },
    {
      All: 0,
      Websites: 0,
      Applications: 0,
      'AI Projects': 0,
    }
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues
): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const trimmedName = values.fullName.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.projectType.trim()) {
    errors.projectType = 'Please choose a project type.';
  }

  if (trimmedMessage.length < 15) {
    errors.message =
      'Please share a short project brief (at least 15 characters).';
  }

  return errors;
}

export function hasValidationErrors(errors: ContactFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function formatInquirySummary(values: ContactFormValues): string {
  const budget = values.budgetRange.trim() || 'Not specified';
  return [
    `Name: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    `Project Type: ${values.projectType.trim()}`,
    `Budget Range: ${budget}`,
    '',
    'Message:',
    values.message.trim(),
  ].join('\n');
}

export function buildMailtoUrl(
  recipientEmail: string,
  values: ContactFormValues
): string {
  const subject = `Project Inquiry: ${values.projectType.trim() || 'Freelance Project'} — ${values.fullName.trim()}`;
  const body = formatInquirySummary(values);
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
