/**
 * Shared state for the skill detail slide-over. SkillCards anywhere can call
 * openSkill(slug); a single <SkillDrawer> rendered in the layout reacts to it.
 */
export function useSkillDrawer() {
  const slug = useState<string | null>('skill-drawer-slug', () => null);
  const open = useState<boolean>('skill-drawer-open', () => false);

  function openSkill(s: string) {
    slug.value = s;
    open.value = true;
  }
  function close() {
    open.value = false;
  }
  return { slug, open, openSkill, close };
}
