import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiArrowUpRight, FiChevronDown, FiChevronRight, FiChevronsUp, FiCode, FiDatabase, FiDownload, FiFileText, FiFolder, FiFolderPlus, FiGrid, FiSearch, FiShield, FiStar, FiTerminal, FiX, FiZap } from 'react-icons/fi';
import './GalacticArchive.css';

type ArchiveNode = { id: string; name: string; extension?: string; files?: ArchiveNode[]; content?: string; size?: string };
const file = (id: string, name: string, extension: string, content: string, size = '2.4 KB'): ArchiveNode => ({ id, name, extension, content, size });
const archive: ArchiveNode[] = [
  { id: 'rebellion', name: 'rebel-alliance', files: [
    { id: 'operations', name: 'operations', files: [
      file('hope', 'a-new-hope', '.md', '# OPERATION: A NEW HOPE\n\nPriority transmission · Alliance High Command\n\nOur mission is simple: restore freedom to the galaxy.\n\nMISSION OBJECTIVES\n01  Retrieve the stolen Death Star plans\n02  Deliver the data to the Rebel base on Yavin IV\n03  Identify a weakness in the battle station\n\nRendezvous at the Great Temple. Keep your comms encrypted.\n\nMay the Force be with you.'),
      file('rogue', 'rogue-one-briefing', '.md', '# ROGUE ONE\n\nDestination: Scarif.\nRetrieve Project Stardust from the Imperial archive.\n\nRebellions are built on hope.'),
      file('hoth', 'echo-base-protocol', '.json', '{\n  "base": "Echo",\n  "system": "Hoth",\n  "shield": "active",\n  "evacuation": "standby"\n}'),
    ] },
    { id: 'fleet', name: 'fleet-intelligence', files: [file('xwing', 'x-wing-schematics', '.json', '{\n  "craft": "T-65 X-wing",\n  "manufacturer": "Incom",\n  "s-foils": "attack position"\n}'), file('falcon', 'millennium-falcon', '.log', 'YT-1300 LIGHT FREIGHTER\n\nPilot: Han Solo\nCo-pilot: Chewbacca\n\nHyperdrive repairs completed. Probably.') ] },
    file('fulcrum', 'fulcrum-transmission', '.log', 'ENCRYPTED CHANNEL // FULCRUM\n\nThe Imperial convoy departs at dawn.\nTrust in the Force. Stay in the shadows.'),
  ] },
  { id: 'jedi', name: 'jedi-order', files: [
    { id: 'holocrons', name: 'holocrons', files: [file('code', 'the-jedi-code', '.md', '# THE JEDI CODE\n\nThere is no emotion, there is peace.\nThere is no ignorance, there is knowledge.\nThere is no passion, there is serenity.\nThere is no chaos, there is harmony.\nThere is no death, there is the Force.'), file('kyber', 'kyber-crystal-index', '.json', '{\n  "origin": "Ilum",\n  "resonance": "harmonious",\n  "colors": ["blue", "green", "violet"]\n}') ] },
    file('training', 'padawan-training', '.md', '# PADAWAN TRAINING\n\nLesson 01: Patience.\nLesson 02: Listen to the living Force.\nLesson 03: Your focus determines your reality.'),
  ] },
  { id: 'empire', name: 'galactic-empire', files: [file('stardust', 'project-stardust', '.json', '{\n  "classification": "top secret",\n  "station": "DS-1",\n  "thermal_exhaust_port": "REDACTED"\n}'), file('vader', 'vader-directive', '.md', '# IMPERIAL DIRECTIVE\n\nLocate the stolen plans.\nBring the passengers to Lord Vader.')] },
  { id: 'outer', name: 'outer-rim', files: [file('tatooine', 'tatooine-star-chart', '.json', '{\n  "suns": ["Tatoo I", "Tatoo II"],\n  "settlement": "Mos Eisley"\n}'), file('bounty', 'bounty-hunter-guild', '.log', 'GUILD CONTRACTS\n\nAll bounties must be confirmed by the guild.\nThis is the way.')] },
  file('readme', 'galactic-field-guide', '.md', '# A GALAXY OF KNOWLEDGE\n\nExplore the archives. Discover the stories.\n\nSelect a file to intercept its transmission.'),
];
const label = (item: ArchiveNode): string => item.name + (item.extension && !item.name.endsWith(item.extension) ? item.extension : '');
function filterNodes(nodes: ArchiveNode[], query: string): ArchiveNode[] {
  return nodes.flatMap(node => {
    if (label(node).toLowerCase().includes(query)) return [node];
    const files = node.files && filterNodes(node.files, query);
    return files?.length ? [{ ...node, files }] : [];
  });
}
const allFiles = (nodes: ArchiveNode[]): ArchiveNode[] => nodes.flatMap(n => n.files ? allFiles(n.files) : [n]);
const files = allFiles(archive);
function FileGlyph({ item }: { item: ArchiveNode }) {
  return item.files ? <FiFolder /> : item.extension === '.json' ? <FiCode /> : item.extension === '.log' ? <FiTerminal /> : <FiFileText />;
}
export default function GalacticArchive() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(new Set(['rebellion', 'operations', 'jedi']));
  const [selected, setSelected] = useState(files[0]);
  const [side, setSide] = useState<'light' | 'dark'>('light');
  const [starred, setStarred] = useState(new Set<string>());
  const [tab, setTab] = useState('all');
  const [preview, setPreview] = useState(true);
  const visible = useMemo(() => filterNodes(tab === 'starred' ? files.filter(f => starred.has(f.id)) : archive, query.toLowerCase().trim()), [query, tab, starred]);
  const toggle = (id: string) => setOpen(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const renderTree = (nodes: ArchiveNode[], depth = 0) => <ul className="ga-tree">{nodes.map(item => {
    const expanded = !!item.files && (open.has(item.id) || !!query.trim());
    return <li key={item.id}>
      <button className={`ga-node ${selected.id === item.id ? 'selected' : ''} ${item.files ? 'folder' : `file ${item.extension?.slice(1)}`}`} style={{ paddingLeft: 18 + depth * 23 }} onClick={() => item.files ? toggle(item.id) : setSelected(item)} aria-expanded={item.files ? expanded : undefined}>
        <span className="ga-chevron">{item.files && (expanded ? <FiChevronDown /> : <FiChevronRight />)}</span><FileGlyph item={item} /><span>{label(item)}</span>{item.files && <small>{allFiles(item.files).length}</small>}{starred.has(item.id) && <FiStar className="ga-starred" />}
      </button>
      {expanded && <div className="ga-branch" key={`${item.id}-expanded`}>{renderTree(item.files!, depth + 1)}</div>}
    </li>;
  })}</ul>;
  const download = () => { const url = URL.createObjectURL(new Blob([selected.content || ''], { type: 'text/plain' })); const a = document.createElement('a'); a.href = url; a.download = label(selected); a.click(); URL.revokeObjectURL(url); };
  return <div className={`galactic-archive ${side}`}>
    <header className="ga-nav"><Link to="/" className="ga-brand"><span className="ga-insignia">✳</span><span>THE JEDI <b>ARCHIVES</b></span></Link><span className="ga-nav-caption">KNOWLEDGE IS THE PATH TO THE FORCE.</span><div className="ga-online"><i /> HOLO-NET CONNECTED</div></header>
    <main className="ga-main">
      <section className="ga-hero"><div><div className="ga-eyebrow"><span /> CORUSCANT · JEDI TEMPLE · SECTOR 07</div><h1>A galaxy of knowledge.<br /><em>At your command.</em></h1><p>From ancient holocrons to intercepted transmissions.<br />Explore the files that shaped a galaxy far, far away.</p><div className="ga-hero-meta"><span><FiDatabase /> {files.length} archived files</span><span><FiShield /> Alliance clearance</span><span className="ga-version">ARCHIVE v.04</span></div></div><div className="ga-orbit-art" aria-hidden="true"><div className="ga-orbit o1" /><div className="ga-orbit o2" /><div className="ga-planet"><div className="ga-dish" /><div className="ga-equator" /></div><span className="ga-art-label">DS-1 ORBITAL BATTLE STATION<br /><b>SCHEMATIC 001 / CLASSIFIED</b></span><span className="ga-art-cross">+</span></div></section>
      <section className="ga-workspace"><div className="ga-workspace-top"><div><FiFolderPlus /><h2>Archive explorer</h2><span> / GALACTIC DATABASE</span></div><div className="ga-side-switch"><button className={side === 'light' ? 'active' : ''} onClick={() => setSide('light')}><i /> Light side</button><button className={side === 'dark' ? 'active' : ''} onClick={() => setSide('dark')}><i /> Dark side</button></div></div>
        <div className="ga-tools"><label className="ga-search"><FiSearch /><input aria-label="Search archive" placeholder="Search the archives..." value={query} onChange={e => setQuery(e.target.value)} />{query ? <button aria-label="Clear search" onClick={() => setQuery('')}><FiX /></button> : <kbd>⌕</kbd>}</label><button className="ga-tool" onClick={() => setOpen(new Set())}><FiChevronsUp /> Collapse all</button><button className={`ga-tool ${preview ? 'enabled' : ''}`} onClick={() => setPreview(!preview)}><FiGrid /> Preview</button></div>
        <div className={`ga-panels ${preview ? '' : 'no-preview'}`}><section className="ga-browser" aria-label="Archive file browser"><div className="ga-tabs"><button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>All files <span>{files.length}</span></button><button className={tab === 'starred' ? 'active' : ''} onClick={() => setTab('starred')}><FiStar /> Starred <span>{starred.size}</span></button></div><div className="ga-tree-heading"><span>NAME</span><span><FiArrowDown /></span></div><div className="ga-tree-scroll">{visible.length ? renderTree(visible) : <div className="ga-empty"><FiSearch /><h3>{tab === 'starred' && !query ? 'Your personal holocron' : 'No transmissions found'}</h3><p>{tab === 'starred' && !query ? 'Star a file in the preview to save it here.' : 'Try a different file or faction name.'}</p></div>}</div><div className="ga-browser-footer"><i /> {query ? `${allFiles(visible).length} matching files` : 'All systems operational'}<span>READ ONLY</span></div></section>
        {preview && <aside className="ga-preview"><div className="ga-preview-top"><span>FILE PREVIEW</span><div><button title={starred.has(selected.id) ? 'Unstar file' : 'Star file'} aria-label={starred.has(selected.id) ? 'Unstar file' : 'Star file'} className={starred.has(selected.id) ? 'is-starred' : ''} onClick={() => setStarred(prev => { const next = new Set(prev); if (next.has(selected.id)) next.delete(selected.id); else next.add(selected.id); return next; })}><FiStar /></button><button title="Download file" aria-label="Download file" onClick={download}><FiDownload /></button></div></div><div className="ga-file-info"><div className="ga-document"><FileGlyph item={selected} /></div><h3>{label(selected)}</h3><p>{selected.extension?.slice(1).toUpperCase()} DOCUMENT <span>·</span> {selected.size}</p><span className="ga-clearance"><FiShield /> DECLASSIFIED</span></div><div className="ga-transmission"><div><span /><b>TRANSMISSION CONTENTS</b><FiTerminal /></div><pre>{selected.content}</pre><div className="ga-end">— END OF TRANSMISSION —</div></div><div className="ga-preview-footer"><FiZap /><span>“The Force will be with you. Always.”<small>OBI-WAN KENOBI</small></span></div></aside>}
        </div>
      </section><footer className="ga-footer"><span>✳ &nbsp; PRESERVING THE PAST. PROTECTING THE FUTURE.</span><span>A fan-made archive · May the Force be with you. <FiArrowUpRight /></span></footer>
    </main>
  </div>;
}
