import Image from "next/image";
import type { Education, Role } from "@/lib/data";

/** "2025-03" as a count of months, so ranges are plain subtraction. */
function toMonth(value: string): number {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

const label = (month: number) =>
  new Date(Date.UTC(Math.floor(month / 12), month % 12)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

function Logo({ src }: { src: string }) {
  return (
    <span className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-edge bg-white">
      <Image src={src} alt="" fill sizes="48px" className="object-contain p-1.5" />
    </span>
  );
}

/** Roles against a shared month axis, one cell a month, so overlaps show. */
export default function Timeline({
  roles,
  education,
}: {
  roles: Role[];
  education: Education;
}) {
  const now = new Date();
  const thisMonth = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const first = Math.min(...roles.map((r) => toMonth(r.start)));
  const months = Array.from({ length: thisMonth - first + 1 }, (_, i) => first + i);

  return (
    <div className="panel px-5 sm:px-8">
      <ul className="divide-y divide-edge">
        {roles.map((role) => {
          const start = toMonth(role.start);
          const end = role.end ? toMonth(role.end) : thisMonth;
          return (
            <li
              key={role.company}
              className="grid items-center gap-x-10 gap-y-4 py-6 lg:grid-cols-[24rem_1fr]"
            >
              <div className="flex items-center gap-4">
                <Logo src={role.logo} />
                <div>
                  <h3 className="font-semibold">
                    <a className="hover:text-on" href={role.href}>
                      {role.company}
                    </a>
                  </h3>
                  <p className="text-[0.9375rem] text-muted">{role.role}</p>
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm text-muted tabular-nums">
                  {label(start)} – {role.end ? label(end) : "Present"}
                </p>
                <div className="flex gap-[3px]" aria-hidden="true">
                  {months.map((m) => (
                    <span
                      key={m}
                      title={label(m)}
                      className={`h-3 flex-1 rounded-[3px] ${
                        m < start || m > end ? "bg-off" : role.end ? "bg-on-soft" : "bg-on"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {role.summary && <p className="max-w-[70ch] lg:col-span-2">{role.summary}</p>}
            </li>
          );
        })}
        <li className="grid items-center gap-x-10 gap-y-3 py-6 lg:grid-cols-[24rem_1fr]">
          <div className="flex items-center gap-4">
            <Logo src={education.logo} />
            <div>
              <h3 className="font-semibold">{education.school}</h3>
              <p className="text-[0.9375rem] text-muted">{education.degree}</p>
            </div>
          </div>
          <p className="text-sm text-muted tabular-nums">{education.date}</p>
        </li>
      </ul>
    </div>
  );
}
