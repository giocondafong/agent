import { PageHeader, SubNav } from './ui.jsx';

/** A primary section: editorial header, sub-navigation and the active view. */
export default function Shell({ section, tabs, tab, eyebrow, title, intro, children }) {
  const current = tabs.some(t => t.id === tab) ? tab : tabs[0].id;
  return (
    <div className="page">
      <PageHeader eyebrow={eyebrow} title={title} intro={intro} />
      <SubNav section={section} tabs={tabs} current={current} />
      <div className="sub-page" key={current}>{children(current)}</div>
    </div>
  );
}
