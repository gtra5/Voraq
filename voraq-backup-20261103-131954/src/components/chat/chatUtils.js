export const displayName = (person) => {
  if (!person) return 'Unknown';
  const name = `${person.firstName || ''} ${person.lastName || ''}`.trim();
  if (name) return name;
  return person.email || 'Unknown';
};