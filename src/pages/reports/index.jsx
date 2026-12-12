import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { REPORT_GROUPS } from "./reports.config";

export default function ReportsIndex() {
  const navigate = useNavigate();

  return (
    <div className="overflow-y-auto overflow-x-hidden w-full min-w-0 mt-11 md:mt-0">
      <div className="w-full min-w-0 space-y-5 md:space-y-6">
        <Breadcrumb className="mb-3 md:mb-4">
          <BreadcrumbList className="text-[11px] gap-1.5">
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/"
                onClick={(e) => { e.preventDefault(); navigate("/"); }}
              >
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-slate-700">Reports</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {REPORT_GROUPS.map((group) => (
          <section key={group.id}>
            <h2 className="text-[11px] font-normal uppercase tracking-wide text-slate-400 mb-2">{group.label}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
              {group.items.map((item) => (
                <button
                  key={item.key}
                  onClick={() => navigate(item.path)}
                  className="text-left bg-white rounded-lg border border-slate-200/70 hover:border-slate-300 transition-colors"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-normal text-slate-800 mb-1">{item.label}</p>
                        <p className="text-[11px] font-normal text-slate-400 leading-snug">{item.desc}</p>
                      </div>
                      <div className="p-1.5 rounded-md border border-slate-100 bg-slate-50 text-slate-500 shrink-0">
                        <item.icon className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="flex items-center gap-1 text-[11px] font-normal text-slate-400 mt-3">
                      View report <ArrowRight className="w-3 h-3" />
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
