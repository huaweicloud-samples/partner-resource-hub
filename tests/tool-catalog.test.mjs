import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyTool } from '../scripts/tool-catalog.mjs';

test('DWS sizing Skill stays in the data domain even for migration scenarios', () => {
  assert.deepEqual(classifyTool({
    slug: 'dws-spec-planner-skill', title: '数据仓库DWS迁移与新建场景规格规划Skill', tags: ['迁移'],
  }), { domain: 'data', format: 'skill' });
});

test('SAC is a delivery platform', () => {
  assert.deepEqual(classifyTool({
    slug: 'sac-insight', title: 'SAC 解决方案洞察平台', tags: ['ECS', 'Terraform'],
  }), { domain: 'deployment', format: 'platform' });
});

test('primary purpose takes precedence over secondary tags', () => {
  assert.deepEqual(classifyTool({
    slug: 'skill-ecs', title: 'Skill: ECS 性能监控', tags: ['FinOps', '成本'],
  }), { domain: 'operations', format: 'skill' });
});

test('uncategorized tools remain discoverable', () => {
  assert.deepEqual(classifyTool({
    slug: 'new-tool', title: 'New tool', tags: [],
  }), { domain: 'other', format: 'standalone' });
});
