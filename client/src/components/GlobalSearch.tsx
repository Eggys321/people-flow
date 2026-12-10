import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { Application, Department, Employee, Job } from '@people-flow/shared';
import { IconBriefcase, IconBuilding, IconFileText, IconSearch, IconUser } from '@/components/icons/DashboardIcons';
import { Skeleton } from '@/components/Skeleton';
import { useClickOutside } from '@/hooks/useClickOutside';
import { searchService } from '@/services/searchService';

function ResultRow({
  to,
  onClick,
  chipBg,
  iconColor,
  icon: Icon,
  primary,
  secondary,
}: {
  to: string;
  onClick: () => void;
  chipBg: string;
  iconColor: string;
  icon: typeof IconUser;
  primary: string;
  secondary: string;
}) {
  return (
    <Link to={to} onClick={onClick} className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-surface-tint">
      <div className={`flex size-8 shrink-0 items-center justify-center rounded-[9px] ${chipBg}`}>
        <Icon className={`size-4 ${iconColor}`} />
      </div>
      <p className="truncate text-sm text-text">
        <span className="font-semibold">{primary}</span>
        <span className="text-text-muted"> · {secondary}</span>
      </p>
    </Link>
  );
}

function ResultGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-2">
      <p className="px-4 pb-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-text-muted-2">{label}</p>
      {children}
    </div>
  );
}

export function GlobalSearch({ organizationId, className = '' }: { organizationId: string; className?: string }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const trimmed = query.trim();

  const { data: results, isLoading } = useQuery({
    queryKey: ['search', organizationId, trimmed],
    queryFn: () => searchService.search(organizationId, trimmed),
    enabled: trimmed.length > 0,
  });

  useClickOutside(containerRef, () => setOpen(false), open);

  function closeAndClear() {
    setOpen(false);
    setQuery('');
  }

  const totalResults = results
    ? results.employees.length + results.departments.length + results.jobs.length + results.applications.length
    : 0;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label className="relative block w-full">
        <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-text-muted-2" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => trimmed.length > 0 && setOpen(true)}
          placeholder="Search employees, departments, or jobs..."
          className="w-full rounded-[11px] border-2 border-border bg-surface-tint py-2.5 pl-10 pr-3.5 text-sm text-text outline-none transition-colors focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/25"
        />
      </label>

      {open && trimmed.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-110 overflow-y-auto rounded-2xl border border-border bg-white shadow-lg sm:w-110">
          {isLoading ? (
            <div className="py-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2">
                  <Skeleton className="size-8 shrink-0 rounded-[9px]" />
                  <Skeleton className="h-4 w-2/3 rounded" />
                </div>
              ))}
            </div>
          ) : !results || totalResults === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-text-muted">No results for "{trimmed}"</p>
          ) : (
            <>
              {results.employees.length > 0 && (
                <ResultGroup label="Employees">
                  {results.employees.map((e: Employee) => (
                    <ResultRow
                      key={e.id}
                      to={`/employees/${e.id}`}
                      onClick={closeAndClear}
                      chipBg="bg-chip-green"
                      iconColor="text-success"
                      icon={IconUser}
                      primary={`${e.firstName} ${e.lastName}`}
                      secondary={e.title}
                    />
                  ))}
                </ResultGroup>
              )}
              {results.departments.length > 0 && (
                <ResultGroup label="Departments">
                  {results.departments.map((d: Department) => (
                    <ResultRow
                      key={d.id}
                      to={`/departments/${d.id}`}
                      onClick={closeAndClear}
                      chipBg="bg-chip-blue"
                      iconColor="text-status-review-text"
                      icon={IconBuilding}
                      primary={d.name}
                      secondary={`${d.memberCount} members`}
                    />
                  ))}
                </ResultGroup>
              )}
              {results.jobs.length > 0 && (
                <ResultGroup label="Jobs">
                  {results.jobs.map((j: Job) => (
                    <ResultRow
                      key={j.id}
                      to={`/jobs/${j.id}`}
                      onClick={closeAndClear}
                      chipBg="bg-chip-purple"
                      iconColor="text-chip-purple-text"
                      icon={IconBriefcase}
                      primary={j.title}
                      secondary={`${j.applicantCount} applicants`}
                    />
                  ))}
                </ResultGroup>
              )}
              {results.applications.length > 0 && (
                <ResultGroup label="Applications">
                  {results.applications.map((a: Application) => (
                    <ResultRow
                      key={a.id}
                      to={`/applications/${a.id}`}
                      onClick={closeAndClear}
                      chipBg="bg-chip-yellow"
                      iconColor="text-chip-yellow-text"
                      icon={IconFileText}
                      primary={a.candidateName}
                      secondary={a.jobTitle}
                    />
                  ))}
                </ResultGroup>
              )}
              <Link
                to={`/search?q=${encodeURIComponent(trimmed)}`}
                onClick={closeAndClear}
                className="block cursor-pointer border-t border-border bg-surface-tint px-4 py-3 text-center text-[13px] font-semibold text-success"
              >
                View all results →
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
