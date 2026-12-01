'use client'

import Image from 'next/image'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { BriefcaseBusiness, ChevronDown, ClipboardList, Megaphone, ShieldCheck, UsersRound, Wrench } from 'lucide-react'
import type { ContentRecord } from '@/lib/admin/content-schema'

type Portfolio = {
  title: string
  summary: string
  icon: typeof BriefcaseBusiness
  memberName?: string
  memberPhoto?: string
}

type LeadershipGroup = 'MT' | 'ME'

function normalizedTitle(value: string) {
  return value.trim().toLocaleLowerCase('ms').replace(/[^a-z0-9]+/g, ' ')
}

function hasDepartmentTerm(value: string, term: string) {
  return ` ${normalizedTitle(value)} `.includes(` ${term} `)
}


function databaseIcon(value: unknown) {
  const icons: Record<string, typeof BriefcaseBusiness> = {
    briefcase: BriefcaseBusiness,
    clipboard: ClipboardList,
    megaphone: Megaphone,
    shield: ShieldCheck,
    users: UsersRound,
    wrench: Wrench,
  }
  return icons[String(value ?? '').toLocaleLowerCase('ms')] ?? BriefcaseBusiness
}

function mergeOrganizationRecords(
  defaults: Portfolio[],
  group: LeadershipGroup,
  leadership: ContentRecord[],
  portfolios: ContentRecord[],
) {
  const groupLeadership = leadership.filter((record) => {
    const department = String(record.department ?? '')
    if (normalizedTitle(department).includes('eksekutif') || hasDepartmentTerm(department, 'me')) return group === 'ME'
    if (normalizedTitle(department).includes('tertinggi') || hasDepartmentTerm(department, 'mt')) return group === 'MT'
    const position = normalizedTitle(String(record.position ?? ''))
    const matchesExecutiveRole = majlisEksekutif.some((item) => normalizedTitle(item.title) === position)
    return matchesExecutiveRole ? group === 'ME' : group === 'MT'
  })
  const groupPortfolios = group === 'ME' ? portfolios : []
  const usedLeadership = new Set<string>()
  const usedPortfolios = new Set<string>()

  const merged = defaults.map((role) => {
    const title = normalizedTitle(role.title)
    const leader = groupLeadership.find((record) => normalizedTitle(String(record.position ?? '')) === title)
    const portfolio = groupPortfolios.find((record) => normalizedTitle(String(record.name ?? '')) === title)
    if (leader) usedLeadership.add(leader.id)
    if (portfolio) usedPortfolios.add(portfolio.id)
    const extraDescription = String(portfolio?.description ?? leader?.description ?? '').trim()
    const summary = extraDescription && normalizedTitle(extraDescription) !== normalizedTitle(role.summary)
      ? [role.summary, extraDescription].filter(Boolean).join(' ')
      : role.summary

    return {
      ...role,
      summary,
      memberName: typeof leader?.full_name === 'string' && leader.full_name ? leader.full_name : role.memberName,
      memberPhoto: typeof leader?.photo_url === 'string' && leader.photo_url ? leader.photo_url : role.memberPhoto,
      title: typeof leader?.position === 'string' ? leader.position : typeof portfolio?.name === 'string' ? portfolio.name : role.title,
    }
  })

  const addedTitles = new Set(merged.map((item) => normalizedTitle(item.title)))
  for (const leader of groupLeadership) {
    const title = String(leader.position ?? '').trim()
    if (!title || usedLeadership.has(leader.id) || addedTitles.has(normalizedTitle(title))) continue
    addedTitles.add(normalizedTitle(title))
    merged.push({
      title,
      summary: typeof leader.description === 'string' ? leader.description : '',
      icon: databaseIcon(leader.department),
      memberName: typeof leader.full_name === 'string' ? leader.full_name : undefined,
      memberPhoto: typeof leader.photo_url === 'string' && leader.photo_url ? leader.photo_url : undefined,
    })
  }

  for (const portfolio of groupPortfolios) {
    const title = String(portfolio.name ?? '').trim()
    if (!title || usedPortfolios.has(portfolio.id) || addedTitles.has(normalizedTitle(title))) continue
    addedTitles.add(normalizedTitle(title))
    merged.push({
      title,
      summary: typeof portfolio.description === 'string' ? portfolio.description : '',
      icon: databaseIcon(portfolio.icon),
      memberName: undefined,
      memberPhoto: undefined,
    })
  }

  return merged
}

const majlisTertinggi: Portfolio[] = [
  { title: 'Presiden', summary: 'Menerajui hala tuju kelab dan menyelaras gerak kerja kepimpinan.', icon: ShieldCheck },
  { title: 'Timbalan Presiden', summary: 'Membantu Presiden menyelaras urusan dan kesinambungan kepimpinan.', icon: UsersRound },
  { title: 'Timbalan Presiden 2', summary: 'Menyokong penyelarasan tugas kepimpinan mengikut agihan yang dipersetujui.', icon: UsersRound },
  { title: 'Setiausaha', summary: 'Menyokong urusan komunikasi, rekod dan dokumentasi rasmi kelab.', icon: ClipboardList },
  { title: 'Timbalan Setiausaha', summary: 'Membantu urusan kesetiausahaan dan dokumentasi kelab.', icon: ClipboardList },
  { title: 'Timbalan Setiausaha 2', summary: 'Menyokong tugasan kesetiausahaan mengikut keperluan organisasi.', icon: ClipboardList },
  { title: 'Bendahari', summary: 'Menyokong pengurusan dan rekod kewangan kelab.', icon: BriefcaseBusiness },
  { title: 'Timbalan Bendahari', summary: 'Membantu urusan kewangan dan rekod bendahari.', icon: BriefcaseBusiness },
]

const majlisEksekutif: Portfolio[] = [
  { title: 'Publisiti', summary: 'Menyokong penyampaian maklumat dan hebahan aktiviti kelab.', icon: Megaphone },
  { title: 'Peralatan', summary: 'Memberi tumpuan kepada pengurusan, penjagaan dan keadaan peralatan gimnasium.', icon: Wrench },
  { title: '3K', summary: 'Fokus kepada Kebersihan, Keceriaan dan Keselamatan persekitaran gimnasium.', icon: ShieldCheck },
  { title: 'Aktiviti', summary: 'Membantu merancang dan menyelaras aktiviti kecergasan kelab.', icon: UsersRound },
  { title: 'Keusahawanan', summary: 'Meneroka idea serta peluang keusahawanan yang sesuai untuk kelab.', icon: BriefcaseBusiness },
  { title: 'Hubungan Korporat', summary: 'Menyokong jaringan dan komunikasi kelab dengan pihak luar.', icon: UsersRound },
  { title: 'Tugas Khas', summary: 'Melaksanakan tugasan khusus yang diberikan mengikut keperluan kelab.', icon: ClipboardList },
]

function PortfolioCard({ portfolio }: { portfolio: Portfolio }) {
  const [expanded, setExpanded] = useState(false)
  const panelId = useId()
  const Icon = portfolio.icon

  return (
    <article className={`portfolio-card${expanded ? ' is-expanded' : ''}`}>
      <button
        type="button"
        className="portfolio-card-toggle"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((value) => !value)}
      >
        <span className="portfolio-icon"><Icon aria-hidden="true" /></span>
        <span className="portfolio-card-title">{portfolio.title}</span>
        <span className="portfolio-expand-icon"><ChevronDown aria-hidden="true" /></span>
      </button>
      <div className="portfolio-card-detail" id={panelId} hidden={!expanded}>
        {portfolio.memberName && (
          <div className="portfolio-member">
            {portfolio.memberPhoto && <Image src={portfolio.memberPhoto} alt={portfolio.memberName} width={44} height={44} />}
            <strong>{portfolio.memberName}</strong>
          </div>
        )}
        <p>{portfolio.summary}</p>
      </div>
    </article>
  )
}

export function OrganizationSection({
  leadershipRecords = [],
  portfolioRecords = [],
  session,
}: {
  leadershipRecords?: ContentRecord[]
  portfolioRecords?: ContentRecord[]
  session?: string
}) {
  const [activeGroup, setActiveGroup] = useState<LeadershipGroup>('MT')
  const mtTabRef = useRef<HTMLButtonElement>(null)
  const meTabRef = useRef<HTMLButtonElement>(null)
  const leadershipGroups = {
    MT: mergeOrganizationRecords(majlisTertinggi, 'MT', leadershipRecords, portfolioRecords),
    ME: mergeOrganizationRecords(majlisEksekutif, 'ME', leadershipRecords, portfolioRecords),
  }
  const roles = leadershipGroups[activeGroup]

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const nextGroup: LeadershipGroup = event.key === 'Home'
      ? 'MT'
      : event.key === 'End'
        ? 'ME'
        : activeGroup === 'MT'
          ? 'ME'
          : 'MT'
    setActiveGroup(nextGroup)
    if (nextGroup === 'MT') mtTabRef.current?.focus()
    else meTabRef.current?.focus()
  }

  return (
    <section className="section organization-section" id="organisasi" aria-labelledby="organization-title">
      <div className="section-shell">
        <div className="organization-intro">
          <div className="section-heading section-heading-light">
            <p className="eyebrow"><span className="eyebrow-mark" /> ORGANISASI &amp; PORTFOLIO</p>
            <h2 id="organization-title">Kepimpinan yang <span>menggerakkan.</span></h2>
            <p>Struktur jawatan dan portfolio Kelab Gimnasium UMSKAL, dengan huraian tanggungjawab setiap peranan.</p>
          </div>
          <span className="organization-session">SESI<br /><strong>{session || '2025/2026'}</strong></span>
        </div>

        <div className="org-tabs" role="tablist" aria-label="Pilih majlis kepimpinan" onKeyDown={handleTabKeyDown}>
          <button ref={mtTabRef} type="button" role="tab" id="tab-mt" aria-selected={activeGroup === 'MT'} aria-controls="org-panel" tabIndex={activeGroup === 'MT' ? 0 : -1} onClick={() => setActiveGroup('MT')}>
            Majlis Tertinggi <span>MT</span>
          </button>
          <button ref={meTabRef} type="button" role="tab" id="tab-me" aria-selected={activeGroup === 'ME'} aria-controls="org-panel" tabIndex={activeGroup === 'ME' ? 0 : -1} onClick={() => setActiveGroup('ME')}>
            Majlis Eksekutif <span>ME</span>
          </button>
        </div>

        <div id="org-panel" role="tabpanel" aria-labelledby={activeGroup === 'MT' ? 'tab-mt' : 'tab-me'} className="org-panel" tabIndex={0}>
          {activeGroup === 'MT' ? (
            <div className="org-chart" aria-label="Carta Majlis Tertinggi">
              <div className="org-chart-row org-chart-president"><PortfolioCard portfolio={roles[0]} /></div>
              <div className="org-chart-row org-chart-deputies">
                {roles.slice(1, 3).map((portfolio) => <PortfolioCard key={portfolio.title} portfolio={portfolio} />)}
              </div>
              <div className="org-chart-row org-chart-secretariat">
                {roles.slice(3).map((portfolio) => <PortfolioCard key={portfolio.title} portfolio={portfolio} />)}
              </div>
            </div>
          ) : (
            <div className="portfolio-grid">
              {roles.map((portfolio) => <PortfolioCard key={portfolio.title} portfolio={portfolio} />)}
            </div>
          )}
        </div>
        <p className="org-footnote">Huraian menerangkan skop umum berdasarkan nama jawatan; perincian rasmi tertakluk kepada pengesahan kelab.</p>
      </div>
    </section>
  )
}
