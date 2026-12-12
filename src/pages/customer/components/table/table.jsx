import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../../components/ui/breadcrumb";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { UserDialog } from "../form";
import { UserService } from "../../../../services/UserService";
import UserCardSkeleton from "../loading";
import UserCard from "../card";
import { UpdatePasswordDialog } from "../update_password";
import customToast from "../../../../components/customToast";
import { Search } from "lucide-react";
import { Input } from "../../../../components/ui/input";
import CustomPagination from "../../../../components/pagination/pagination";

export function CustomerTable() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState(null);
  const [type, setType] = useState("create");
  const [searchText, setSearchText] = useState("");
  const [loading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const handleCloseDialog = () => {
    setIsOpen(false);
    setType("create");
    setPasswordOpen(false);
    setSelectedUser(null);
  };

  const fetchUsers = async () => {
    try {
      setIsLoading(true);

      const service = UserService();

      const response = await service.fetchAllCustomers({
        search: searchText,
        page,
      });
      

      if (response?.data?.success) {
        setUsers(response.data?.data?.customers || []);
        setTotalPage(response?.data?.data?.totalPages || 1);
      }
    } catch (error) {
      console.log(error);
      customToast.error("Error Fetching Users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchText,page]);

  const handleOpenEdit = (user) => {
    setIsOpen(true);
    setType("edit");

    setSelectedUser(user);
  };

  const handleOpenPasswordUpdate = (user) => {
    setPasswordOpen(true);
    setSelectedUser(user);
  };

  return (
    <div className="mt-2 md:mt-0 min-w-0">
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
            <BreadcrumbPage className="text-slate-700">Customers</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap justify-between gap-2 mb-3">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            placeholder="Search customers..."
            className="pl-9 h-9 text-[11px] font-normal border-slate-200 rounded-lg bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 min-w-0">
        {loading ? (
          [...Array(9)].map((_, i) => <UserCardSkeleton key={i} />)
        ) : users?.length > 0 ? (
          users?.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              handleOpenEdit={handleOpenEdit}
              handleOpenPasswordUpdate={handleOpenPasswordUpdate}
              refresh ={fetchUsers}
              // onDelete={(targetOrder) => handleYourDeleteModal(targetOrder)}
              // onEdit={(orderId) => handleYourEditRedirect(orderId)}
            />
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400 text-[11px] font-normal bg-white border border-slate-200/70 rounded-lg">
            No customers found
          </div>
        )}
      </div>
       <div className="mt-6">
              <CustomPagination
                currentPage={page}
                totalPages={totalPage}
                onPageChange={setPage}
              />
            </div>
      <UserDialog
        isOpen={isOpen}
        handleClose={handleCloseDialog}
        type={type}
        selectedUser={selectedUser}
        onRefresh={fetchUsers}
      />
      <UpdatePasswordDialog
        isOpen={passwordOpen}
        handleClose={handleCloseDialog}
        selectedUser={selectedUser}
        onRefresh={fetchUsers}
      />
    </div>
  );
}
