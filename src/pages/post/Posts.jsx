 
 
import { ProductTable } from "../../components/admin/products/index";
 
export default function Posts() {
  return (
    <div className="overflow-y-auto overflow-x-hidden w-full min-w-0 mt-11 md:mt-0 ">
        <div className=" w-full min-w-0 space-y-3 md:space-y-4">
          <ProductTable />
        </div>
      </div>
    
  );
}
