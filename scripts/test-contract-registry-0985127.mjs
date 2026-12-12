import assert from 'node:assert/strict';
import {access,readdir,readFile} from 'node:fs/promises';
const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const registry=JSON.parse(await readFile(new URL('../contracts/index.json',import.meta.url),'utf8'));
const schema=JSON.parse(await readFile(new URL('../contracts/registry.schema.json',import.meta.url),'utf8'));
assert.equal(registry.schema,'mid.contract-registry.v1');
assert.equal(schema.properties.schema.const,registry.schema);
// Governance is an additive v1 format extension, while the current release
// still requires its canonical policy and complete entry-point inventory below.
assert.ok(!schema.required.includes('releaseGovernance'),'Historical v1 registries must remain structurally valid');
assert.deepEqual(schema.properties.releaseGovernance.required,['canonicalPolicy','entryPoints']);
const entryPointPattern=new RegExp(schema.properties.releaseGovernance.properties.entryPoints.items.pattern);
for(const path of ['AGENTS.md','.github/copilot-instructions.md','.kilo/skills/mid-handoff/SKILL.md','docs/releases/MID_RELEASE_TRAIN_PREPARATION.md'])assert.match(path,entryPointPattern);
for(const path of ['', '/AGENTS.md','..','../AGENTS.md','docs/../../AGENTS.md','docs/..','C:/AGENTS.md','docs\\..\\AGENTS.md','AGENTS.md\n','%2e%2e/AGENTS.md','docs/%2e%2e/%2e%2e/AGENTS.md','AGENTS.md?query','AGENTS.md#fragment','.\t./AGENTS.md','AGENTS.md\u0000'])assert.doesNotMatch(path,entryPointPattern,'Unsafe registry entry point: '+JSON.stringify(path));
assert.equal(registry.releaseVersion,pkg.version);
assert.equal(registry.normativeFormat,'markdown');
const rows=registry.contracts||[],paths=rows.map(row=>row.path);
assert.equal(new Set(paths).size,paths.length);
assert.equal(new Set(rows.map(row=>row.id)).size,rows.length);
for(const row of rows){assert.match(row.path,/^MID_.*CONTRACT.*\.md$/);assert.ok(['active','historical'].includes(row.status));await access(new URL('../'+row.path,import.meta.url));}
const actual=(await readdir(new URL('../',import.meta.url))).filter(name=>/^MID_.*CONTRACT.*\.md$/i.test(name)).sort();
assert.deepEqual([...paths].sort(),actual,'contracts/index.json muss jeden normativen Root-Vertrag exakt einmal registrieren.');
// Cross-contract release operating policy is centralized, never copied into
// individual domain semantics. Guard the references in existing contract QA.
const architecture='docs/releases/MID_RELEASE_TRAIN_PREPARATION.md';
assert.ok(registry.policy.includes('MID Adaptive Release Pipeline')&&registry.policy.includes(architecture),'Global release operating policy missing from contract registry');
for(const path of ['AGENTS.md','MID_CHATGPT_GITHUB_CONTRACT.md','MID_COST_GOVERNANCE_CONTRACT.md','MID_REPLIT_HANDOFF_CONTRACT.md','MID_WORKER_AUTO_DEPLOY_CONTRACT.md','MID_DWD_RUC_PIPELINE_CONTRACT.md','MID_CROSS_PLATFORM_CONTRACT.md','docs/implementation/MID_CANONICAL_RELEASE_ENTRY_2026_11_08.md','docs/implementation/MID_ADAPTIVE_PERFORMANCE_BUDGETS_2026_12_02.md']){
 const doc=await readFile(new URL('../'+path,import.meta.url),'utf8');
 assert.ok(doc.includes('MID Adaptive Release Pipeline')&&doc.includes(architecture),'Release operating policy reference missing: '+path);
}
const operatingPolicy=await readFile(new URL('../'+architecture,import.meta.url),'utf8');
assert.ok(operatingPolicy.includes('## MID Adaptive Release Pipeline')&&operatingPolicy.includes('### Vertragsgeltung, automatisierter Betrieb und Abschluss'),'Canonical operating policy or acceptance section missing');
console.log('MID v0.9.85.127: Vertragsregistry vollständig.');

// Resolve the common policy for every active contract and every declared entry point.
assert.equal(registry.releaseGovernance?.canonicalPolicy,architecture);
const entryPoints=registry.releaseGovernance.entryPoints;
assert.ok(Array.isArray(entryPoints)&&entryPoints.length>0);
assert.equal(new Set(entryPoints).size,entryPoints.length);
for(const path of entryPoints){
 assert.match(path,entryPointPattern,'Entry point must be repository-relative');
 const doc=await readFile(new URL('../'+path,import.meta.url),'utf8');
 assert.ok(doc.includes(architecture),'Active release entry point lacks canonical policy: '+path);
 for(const legacy of ['→ server-side ZIP →','→ serverseitiges ZIP →','gilt der tatsächlich promovierte Legacy-Pfad'])assert.ok(!doc.includes(legacy),'Active entry point requires obsolete legacy transport: '+path);
}
assert.ok(operatingPolicy.includes('## Verbindliche Regelgeltung und kontinuierliche Betriebsabnahme'));
console.log(`Common release policy resolves for ${rows.filter(r=>r.status==='active').length} active contracts and ${entryPoints.length} entry points.`);
