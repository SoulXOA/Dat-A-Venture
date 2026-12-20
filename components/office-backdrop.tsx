// A bright office drawn in public/backgrounds/office.svg, fixed behind the
// page. A light wash on top keeps text readable (WCAG contrast). Decoration
// only, so screen readers skip it.
export function OfficeBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[url(/backgrounds/office.svg)] bg-cover bg-center" />
      <div className="absolute inset-0 bg-mist/60" />
    </div>
  );
}
