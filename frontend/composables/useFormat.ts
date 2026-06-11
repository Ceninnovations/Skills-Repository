export function useFormat() {
  const formatDate = (d?: string) =>
    d
      ? new Date(d).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '';
  return { formatDate };
}
