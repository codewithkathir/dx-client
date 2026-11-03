'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CalendarClock, ChevronRight, Gauge, Plus, Receipt, Wrench } from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorPanel } from '@/components/feedback/ErrorPanel';
import { MobileTopBar } from '@/components/mobile/MobileTopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { USER_ROUTES } from '@/constants/routes.constants';
import { useMyAssets } from '@/features/assets/hooks/useAssets';
import { useVehicleWorkDropdown } from '@/features/expenses/hooks/useExpenseQueries';
import { shortDate } from '@/features/expenses/utils/claim.utils';
import { formatExpenseDate } from '@/features/expenses/utils/expense.utils';
import { MyOdometerForm } from '@/features/vehicles/components/MyOdometerForm';
import {
  DUE_STATUS_LABELS,
  DUE_STATUS_VARIANT,
  ODOMETER_SOURCE_LABELS,
  dueStatus,
  formatKm,
} from '@/features/vehicles/constants/vehicle.constants';
import { useMyOdometerReadings, useMyServiceRecords, useMyVehicleSummary } from '@/features/vehicles/hooks/useVehicles';
import { formatMoney, todayIso } from '@/utils/money.utils';

const STAGE_LABEL = { pending: 'Pending', approved: 'Approved', paid: 'Paid', rejected: 'Rejected' } as const;

function Section({ title, icon: Icon, children }: { title: string; icon: typeof Wrench; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold">
        <Icon className="size-4 text-primary" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

const card = 'overflow-hidden rounded-[14px] border border-border bg-card';
const row = 'flex items-start justify-between gap-3 px-4 py-3 not-first:border-t not-first:border-border';

/** Oil change, tyres…: each opens a claim already filled in for this vehicle and job. */
function VehicleWork({ assetId, disabled }: { assetId: number; disabled: boolean }) {
  const { data: work = [], isLoading } = useVehicleWorkDropdown();
  if (isLoading) return <Skeleton className="h-24 rounded-[14px]" />;
  return (
    <div className="flex flex-col gap-2">
      {work.length > 0 ? (
        <div className={card}>
          {work.map((w) =>
            disabled ? (
              <div key={w.serviceTypeId} className={`${row} opacity-60`}>
                <span className="text-[15px] font-medium">{w.serviceTypeName}</span>
              </div>
            ) : (
              <Link
                key={w.serviceTypeId}
                href={USER_ROUTES.EXPENSE_NEW_FOR_VEHICLE(assetId, w)}
                className={`${row} items-center hover:bg-muted/50`}
              >
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium">{w.serviceTypeName}</span>
                  <span className="block truncate text-xs text-muted-foreground">{w.categoryPath}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            ),
          )}
        </div>
      ) : (
        <p className="px-1 text-sm text-muted-foreground">
          Your administrator hasn&apos;t set up vehicle jobs yet. Use &quot;Other vehicle expense&quot; below.
        </p>
      )}
      {disabled ? null : (
        <Button
          variant="outline"
          size="lg"
          className="h-12 w-full text-[15px]"
          render={<Link href={USER_ROUTES.EXPENSE_NEW_FOR_VEHICLE(assetId)} />}
        >
          <Plus className="size-5" />
          Other vehicle expense
        </Button>
      )}
    </div>
  );
}

function ServiceHistory({ assetId }: { assetId: number }) {
  const { data, isLoading, isError } = useMyServiceRecords(assetId);
  if (isError) return <p className="px-1 text-sm text-muted-foreground">Couldn&apos;t load the service history.</p>;
  if (isLoading || !data) return <Skeleton className="h-32 rounded-[14px]" />;
  if (data.items.length === 0) {
    return (
      <div className={`${card} p-5`}>
        <EmptyState title="No services yet" description="Oil changes, services and renewals your admin logs show up here." />
      </div>
    );
  }
  return (
    <div className={card}>
      {data.items.map((r) => (
        <div key={r.id} className={row}>
          <div className="min-w-0">
            <div className="text-[15px] font-medium">{r.serviceTypeName}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">
              {[formatExpenseDate(r.startDate), r.odometerKm !== null ? formatKm(r.odometerKm) : null].filter(Boolean).join(' · ')}
            </div>
            {r.notes ? <div className="mt-1 text-[13px] break-words text-muted-foreground">{r.notes}</div> : null}
          </div>
          {r.endDate || r.nextDueKm !== null ? (
            <div className="shrink-0 text-right text-xs text-muted-foreground">
              Next
              <div className="font-medium text-foreground">
                {[r.endDate ? shortDate(r.endDate) : null, r.nextDueKm !== null ? formatKm(r.nextDueKm) : null]
                  .filter(Boolean)
                  .join(' / ')}
              </div>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function OdometerHistory({ assetId }: { assetId: number }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isFetching } = useMyOdometerReadings(assetId, page);
  if (isError) return <p className="px-1 text-sm text-muted-foreground">Couldn&apos;t load the readings.</p>;
  if (isLoading || !data) return <Skeleton className="h-32 rounded-[14px]" />;
  if (data.items.length === 0) return <p className="px-1 text-sm text-muted-foreground">No readings yet.</p>;
  const { totalPages } = data.meta;
  return (
    <div className="flex flex-col gap-2">
      <div className={card}>
        {data.items.map((r) => (
          <div key={r.id} className={row}>
            <div className="min-w-0">
              <div className="text-[15px] font-medium tabular-nums">{formatKm(r.readingKm)}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {formatExpenseDate(r.readingDate)}
                {r.notes ? ` · ${r.notes}` : ''}
              </div>
            </div>
            <Badge variant="muted">{ODOMETER_SOURCE_LABELS[r.source]}</Badge>
          </div>
        ))}
      </div>
      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => p - 1)}>
            Newer
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages || isFetching} onClick={() => setPage((p) => p + 1)}>
            Older
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/** Employee app: the vehicle I'm driving — km, what's due, its history and my claims for it. */
export function MyVehicleContent() {
  const assignmentId = Number(useParams<{ assignmentId: string }>().assignmentId);
  const assets = useMyAssets();
  const asset = assets.data?.current.find((a) => a.assignmentId === assignmentId && a.category === 'vehicle') ?? null;
  const summary = useMyVehicleSummary(asset?.assetId ?? null);

  const title = asset?.name ?? 'My vehicle';
  const topBar = <MobileTopBar title={title} backHref={USER_ROUTES.ASSETS} />;

  if (assets.isError) {
    return (
      <div className="flex flex-col">
        {topBar}
        <div className="px-5 pt-2">
          <ErrorPanel title="Couldn't load your vehicle" message={assets.error?.message ?? 'Something went wrong'} onRetry={() => assets.refetch()} />
        </div>
      </div>
    );
  }
  if (assets.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {topBar}
        <div className="flex flex-col gap-4 px-5">
          <Skeleton className="h-28 rounded-[14px]" />
          <Skeleton className="h-48 rounded-[14px]" />
        </div>
      </div>
    );
  }
  if (!asset) {
    return (
      <div className="flex flex-col">
        {topBar}
        <div className={`${card} mx-5 mt-2 p-6`}>
          <EmptyState title="Vehicle not found" description="This vehicle isn't assigned to you any more." />
        </div>
      </div>
    );
  }

  const today = todayIso();
  const km = summary.data?.odometer?.readingKm ?? asset.odometer?.readingKm ?? null;
  const kmDate = summary.data?.odometer?.readingDate ?? asset.odometer?.readingDate ?? null;
  const makeModel = [asset.brand, asset.model].filter(Boolean).join(' ');
  const due = (summary.data?.due ?? []).map((d) => ({ ...d, status: dueStatus(d, true, km, today) }));

  return (
    <div className="flex flex-col pb-8">
      {topBar}
      <div className="flex flex-col gap-6 px-5 pt-2">
        <div className={`${card} p-4`}>
          <div className="font-mono text-[13px] text-muted-foreground">{asset.assetNo}</div>
          {makeModel ? <div className="text-sm text-muted-foreground">{makeModel}</div> : null}
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <div className="text-xs text-muted-foreground">Odometer</div>
              <div className="text-2xl font-semibold tabular-nums">{km !== null ? formatKm(km) : '—'}</div>
            </div>
            {kmDate ? <div className="text-xs text-muted-foreground">as of {formatExpenseDate(kmDate)}</div> : null}
          </div>
          {!asset.acknowledgedAt ? (
            <p className="mt-3 rounded-lg bg-status-warning px-3 py-2 text-[13px] text-status-warning-ink">
              Confirm you received this vehicle in My assets before updating the odometer.
            </p>
          ) : null}
        </div>

        {asset.acknowledgedAt ? <MyOdometerForm asset={asset} /> : null}

        <Section title="Claim vehicle work" icon={Wrench}>
          <p className="-mt-1 px-1 text-[13px] text-muted-foreground">
            Paid for an oil change, tyres, fuel or other work? Claim it here. Once approved it&apos;s added to this
            vehicle&apos;s history.
          </p>
          <VehicleWork assetId={asset.assetId} disabled={!asset.acknowledgedAt} />
        </Section>

        <Section title="Coming up" icon={CalendarClock}>
          {summary.isLoading ? (
            <Skeleton className="h-24 rounded-[14px]" />
          ) : due.length === 0 ? (
            <p className="px-1 text-sm text-muted-foreground">Nothing scheduled.</p>
          ) : (
            <div className={card}>
              {due.map((d) => (
                <div key={d.serviceTypeName} className={row}>
                  <div className="min-w-0">
                    <div className="text-[15px] font-medium">{d.serviceTypeName}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      Due{' '}
                      {[d.endDate ? formatExpenseDate(d.endDate) : null, d.nextDueKm !== null ? `at ${formatKm(d.nextDueKm)}` : null]
                        .filter(Boolean)
                        .join(' or ')}
                    </div>
                  </div>
                  <Badge variant={DUE_STATUS_VARIANT[d.status]} dot>
                    {DUE_STATUS_LABELS[d.status]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="My claims for this vehicle" icon={Receipt}>
          {summary.isLoading || !summary.data ? (
            <Skeleton className="h-24 rounded-[14px]" />
          ) : (
            <div className={card}>
              <div className="grid grid-cols-3 gap-2 px-4 py-3 text-[13px]">
                <div>
                  <div className="text-muted-foreground">This month</div>
                  <div className="font-semibold tabular-nums">{formatMoney(summary.data.thisMonth.amount)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">This year</div>
                  <div className="font-semibold tabular-nums">{formatMoney(summary.data.thisYear.amount)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Pending</div>
                  <div className="font-semibold tabular-nums">{formatMoney(summary.data.pending.amount)}</div>
                </div>
              </div>
              {summary.data.recentClaims.map((c) => (
                <Link key={c.id} href={USER_ROUTES.EXPENSE_DETAIL(c.id)} className={`${row} hover:bg-muted/50`}>
                  <span className="min-w-0 truncate text-sm">
                    {shortDate(c.date)} · {c.subCategoryName}
                  </span>
                  <span className="shrink-0 text-sm tabular-nums">
                    {formatMoney(c.amount)} <span className="text-muted-foreground">· {STAGE_LABEL[c.stage]}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Section>

        <Section title="Service history" icon={Wrench}>
          <ServiceHistory assetId={asset.assetId} />
        </Section>

        <Section title="Odometer history" icon={Gauge}>
          <OdometerHistory assetId={asset.assetId} />
        </Section>
      </div>
    </div>
  );
}
