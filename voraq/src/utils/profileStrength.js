// The steps that make a job seeker's profile complete. Shared by the
// dashboard's profile tile and the settings page's progress strip.
export const profileSteps = (user) => {
  const profile = user?.profile || {};
  return [
    { key: 'name', label: 'Add your full name', done: Boolean(user?.firstName && user?.lastName) },
    { key: 'headline', label: 'Write a headline', done: Boolean(profile.headline) },
    { key: 'skills', label: 'List your skills', done: Array.isArray(profile.skills) && profile.skills.length > 0 },
    { key: 'professions', label: 'Choose your professions', done: (user?.professions || []).length > 0 },
    { key: 'resume', label: 'Upload your résumé', done: Boolean(profile.resume?.url) },
    { key: 'phone', label: 'Add a phone number', done: Boolean(user?.phone) },
  ];
};

export const profileStrength = (user) => {
  const steps = profileSteps(user);
  const done = steps.filter((s) => s.done).length;
  return { steps, done, total: steps.length, percent: Math.round((done / steps.length) * 100), missing: steps.filter((s) => !s.done) };
};
