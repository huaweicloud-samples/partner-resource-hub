export const domains = [
  { id: 'data', zh: '数据库与数仓', en: 'Databases & DW' },
  { id: 'deployment', zh: '迁移与部署', en: 'Migration & Deployment' },
  { id: 'operations', zh: '运维监控', en: 'Operations' },
  { id: 'cost', zh: '成本优化', en: 'Cost Optimization' },
  { id: 'network', zh: '网络服务', en: 'Networking' },
  { id: 'security', zh: '安全合规', en: 'Security' },
  { id: 'other', zh: '其他', en: 'Other' },
];

export const formats = [
  { id: 'skill', zh: 'Skill', en: 'Skill' },
  { id: 'platform', zh: '平台', en: 'Platform' },
  { id: 'standalone', zh: '独立工具', en: 'Standalone' },
];

// A tool gets one primary domain. Prefer its purpose to incidental tags like FinOps.
const rules = [
  ['data', /DWS|Doris|RDS|数据库|数仓|数据仓库/i],
  ['cost', /账单|费用|成本|价格|目录价|Token 消耗/i],
  ['deployment', /迁移|部署|Terraform|SWR/i],
  ['network', /网络|CDN|安全组/i],
  ['security', /安全|审计|IAM|HSS|CTS/i],
  ['operations', /运维|监控|巡检|查询|管理|ECS|CCE|OBS|LTS/i],
  ['cost', /FinOps/i],
];

export function classifyTool({ slug, title, tags }) {
  if (slug === 'sac-insight') return { domain: 'deployment', format: 'platform' };
  const match = text => rules.find(([, pattern]) => pattern.test(text))?.[0];
  const domain = match(title) || match(tags.join(' ')) || match(slug) || 'other';
  const format = /(?:^|-)skill(?:-|$)/i.test(slug) || /skill/i.test(title)
    ? 'skill' : /平台|platform/i.test(title) ? 'platform' : 'standalone';
  return { domain, format };
}
