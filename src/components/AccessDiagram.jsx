// Schéma générique d'une gestion des accès : aucun nom interne, aucune donnée réelle.
const TXT = {
  fr: {
    label: 'Schéma générique : une console d’administration appelle une API REST qui authentifie (JWT + MFA), vérifie le rôle, impose une double approbation, puis écrit dans la base et le journal d’audit.',
    console: ['Console', 'd’administration'], steps: ['Authentification JWT + MFA', 'Rôles (RBAC)', 'Double approbation'], api: 'API REST', db: ['Base de', 'données'], audit: ['Journal', 'd’audit'],
  },
  en: {
    label: 'Generic diagram: an admin console calls a REST API that authenticates (JWT + MFA), checks the role, requires dual approval, then writes to the database and the audit log.',
    console: ['Admin', 'console'], steps: ['JWT + MFA authentication', 'Roles (RBAC)', 'Dual approval'], api: 'REST API', db: ['Database'], audit: ['Audit', 'log'],
  },
}

const Box = ({ x, y, w, h, lines, cls = 'dg-box' }) => (
  <g>
    <rect className={cls} x={x} y={y} width={w} height={h} rx="12" />
    {lines.map((l, i) => (
      <text key={l} className="dg-text" x={x + w / 2} y={y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18} textAnchor="middle">{l}</text>
    ))}
  </g>
)

export default function AccessDiagram({ lang }) {
  const t = TXT[lang]
  return (
    <svg className="diagram" viewBox="0 0 640 400" role="img" aria-label={t.label}>
      <rect className="dg-bg" width="640" height="400" />
      <Box x={24} y={168} w={142} h={64} lines={t.console} />
      <rect className="dg-api" x="206" y="64" width="248" height="272" rx="16" />
      <text className="dg-title" x="330" y="98" textAnchor="middle">{t.api}</text>
      {t.steps.map((s, i) => <Box key={s} x={222} y={118 + i * 70} w={216} h={52} lines={[s]} cls="dg-step" />)}
      <Box x={494} y={96} w={122} h={74} lines={t.db} />
      <Box x={494} y={238} w={122} h={74} lines={t.audit} />
      <g className="dg-line">
        <path d="M166 200H200" /><path d="M192 193l9 7-9 7" />
        <path d="M330 170v14M330 240v14" />
        <path d="M454 133h34" /><path d="M480 126l9 7-9 7" />
        <path d="M454 275h34" /><path d="M480 268l9 7-9 7" />
      </g>
    </svg>
  )
}
