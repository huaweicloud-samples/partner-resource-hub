---
title: Example: Database Migration to the Cloud Guide
date: 2026-12-18
tags: [Database, Migration Assessment, DRS]
excerpt: Key steps and considerations for migration assessment, data synchronization, cutover rehearsal, and rollback planning.
link: https://www.huaweicloud.com/intl/en-us/migration/
linkText: View migration services
---

## Guide Overview

Database migration is one of the riskiest stages of moving to the cloud. This guide divides migration into six phases: **assessment, pre-migration, synchronization, rehearsal, cutover, and optimization**, helping teams turn uncontrolled risks into checkable, rehearsable task lists.

## Migration Process

1. **Assessment**: Review instance specifications, data volume, object counts, character sets, versions, and dependencies.
2. **Pre-migration**: Check syntax compatibility, account permissions, and time zone and collation differences.
3. **Data synchronization**: Configure continuous full plus incremental synchronization and monitor latency.
4. **Rehearsal**: Run the complete cutover process in a test environment and record duration and issues.
5. **Cutover**: Choose an off-peak window, switch connections according to the plan, and verify core functions.
6. **Optimization**: Adjust parameters, indexes, and specifications based on cloud monitoring.

## Key Checks

| Check Item | Focus |
| --- | --- |
| Version and syntax | Compatibility of stored procedures, triggers, and custom functions |
| Character set and collation | Avoid garbled characters or changed sort order after migration |
| Accounts and permissions | Application and read-only account permissions remain consistent |
| Time zone and time functions | Database, application, and OS time zones are aligned |
| Rollback plan | Retain a writable fallback to the source and a way to catch up data |

## Common Tools

- **DRS (Data Replication Service)**: Supports full plus incremental synchronization, object comparison, and data verification.
- **UGO (Database and Application Migration UGO)**: Evaluates source objects and converts syntax.
- Before migration, use verification tools to confirm the source account has sufficient replication and read permissions.

## Cutover Day Checklist

- [ ] Synchronization latency between source and target has been near 0 for several days.
- [ ] Applications have stopped writing or incremental data has been fully caught up.
- [ ] Data consistency verification has passed and differences have been resolved.
- [ ] Application connection strings, domains, and caches are ready for the switch.
- [ ] Rollback steps, owners, and communication channels are ready.

## FAQ

- **Synchronization latency keeps rising**: Check target specifications, index count, and large transactions.
- **Object migration fails**: Resolve incompatible syntax and missing permissions first, then resynchronize.
- **Performance drops after cutover**: Compare execution plans and parameter settings, and adjust specifications or indexes if needed.

## Related Resources

- [Cross-Border E-commerce Expansion Solution](../solutions/example-cross-border-ecommerce.en.md)
- [Cloud Resource Cost Estimator](../tools/example-cloud-cost-estimator.en.md)
