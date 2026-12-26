import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/portfolioData';
import {
  buildMailtoUrl,
  filterProjects,
  formatInquirySummary,
  getProjectCategoryCounts,
  hasValidationErrors,
  validateContactForm,
} from './portfolioLogic';

test('filterProjects returns all projects when category is All', () => {
  const result = filterProjects(PROJECTS, 'All');
  assert.equal(result.length, 6);
});

test('filterProjects filters Websites, Applications, and AI Projects accurately', () => {
  const websites = filterProjects(PROJECTS, 'Websites');
  const applications = filterProjects(PROJECTS, 'Applications');
  const aiProjects = filterProjects(PROJECTS, 'AI Projects');

  assert.deepEqual(
    websites.map((p) => p.id),
    ['demo-foods', 'rolex']
  );
  assert.deepEqual(
    applications.map((p) => p.id),
    ['printx', 'bookstore', 'rentalhub']
  );
  assert.deepEqual(
    aiProjects.map((p) => p.id),
    ['ai-study-assistant']
  );
});

test('getProjectCategoryCounts aggregates accurate totals per category', () => {
  const counts = getProjectCategoryCounts(PROJECTS);
  assert.deepEqual(counts, {
    All: 6,
    Websites: 2,
    Applications: 3,
    'AI Projects': 1,
  });
});

test('validateContactForm rejects empty and invalid inputs', () => {
  const errors = validateContactForm({
    fullName: 'A',
    email: 'invalid-email',
    projectType: '',
    budgetRange: 'Under $1,000',
    message: 'Too short',
  });

  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.projectType);
  assert.ok(errors.message);
});

test('validateContactForm accepts complete valid submission', () => {
  const errors = validateContactForm({
    fullName: 'Rohan Mehta',
    email: 'rohan@studio.co',
    projectType: 'AI Application Development',
    budgetRange: '$2,500 – $5,000',
    message:
      'We would like to build a web application for summarizing customer research calls.',
  });

  assert.equal(hasValidationErrors(errors), false);
});

test('formatInquirySummary and buildMailtoUrl encode details safely', () => {
  const values = {
    fullName: 'Maya Patel',
    email: 'maya@example.org',
    projectType: 'Landing Page Design',
    budgetRange: '$1,000 – $2,500',
    message: 'Launching a new developer tool next month and need a landing page.',
  };

  const summary = formatInquirySummary(values);
  assert.match(summary, /Name: Maya Patel/);
  assert.match(summary, /Project Type: Landing Page Design/);

  const mailto = buildMailtoUrl('alex@example.com', values);
  assert.ok(mailto.startsWith('mailto:alex@example.com?subject='));
  assert.ok(mailto.includes(encodeURIComponent('Maya Patel')));
  assert.ok(mailto.includes(encodeURIComponent('Landing Page Design')));
});
