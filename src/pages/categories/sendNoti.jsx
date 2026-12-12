 
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/ui/breadcrumb";
import { useNavigate } from "react-router-dom";
import { CategoryTable } from "./components/table";

export default function Categories() {
  const navigate = useNavigate();
  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 mt-11 md:mt-0 ">
      <div className=" space-y-3 md:space-y-4 min-w-0">
        <Breadcrumb className="mb-1">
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
              <BreadcrumbPage className="text-slate-700">Categories</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <CategoryTable />
      </div>
    </main>
  );
}
