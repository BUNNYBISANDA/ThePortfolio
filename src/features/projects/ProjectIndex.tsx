import { otherProjects } from '@/content/projects';

export function ProjectIndex() {
  return (
    <div className="index wrap" data-theme="light" data-part="Project index">
      <i data-thread className="t-index" />
      <div className="chapter-head meta"><span className="fig">Index — also on GitHub</span><span>{otherProjects.length} entries</span></div>
      <ul>
        {otherProjects.map((p, i) => (
          <li key={p.name}>
            <span className="meta">{String(i + 5).padStart(2, '0')}</span>
            <a className="index-name display" href={p.href} target="_blank" rel="noopener" data-cursor="Repository">{p.name}</a>
            <span className="index-what">{p.what}</span>
            <span className="meta index-tech">{p.tech}</span>
            <span className="index-links">
              {p.live && <a className="link" href={p.live} target="_blank" rel="noopener">Live ↗</a>}
              <a className="link" href={p.href} target="_blank" rel="noopener" aria-label={`${p.name} code on GitHub`}>Code ↗</a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
