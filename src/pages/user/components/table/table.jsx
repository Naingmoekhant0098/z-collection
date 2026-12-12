import { Card, CardContent } from "../../../../components/ui/card";
import { Button } from "../../../../components/ui/button";
import { Search, Plus } from "lucide-react";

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
import customToast from "../../../../components/customToast";
import { Input } from "../../../../components/ui/input";
import { UserDialog } from "../form";
import { UserService } from "../../../../services/UserService";
import UserCardSkeleton from "../loading";
import UserCard from "../card";
import { UpdatePasswordDialog } from "../update_password";

export function UserTable() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState(null);
  const [type, setType] = useState("create");
  const [searchText, setSearchText] = useState("");
  const [loading, setIsLoading] = useState(false);
  // const [totalPage, setTotalPage] = useState(1);
  // const [order, setOrder] = useState("desc");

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
      const response = await UserService().fetchAll({
        // order,
        // search: searchText,
      });
      if (response.data?.success) {
        setUsers(response.data?.data || []);
      }
    } catch (error) {
      customToast.error("Error Fetching Users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenEdit = (user) => {
    setIsOpen(true);
    setType("edit");

    setSelectedUser(user);
  };

  const handleOpenPasswordUpdate = (user) => {
    setPasswordOpen(true);
    setSelectedUser(user);
  };

  const filteredUsers = (users || []).filter((user) => {
    if (!searchText) return true;
    const q = searchText.toLowerCase();
    return (
      user?.name?.toLowerCase().includes(q) ||
      user?.email?.toLowerCase().includes(q)
    );
  });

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
            <BreadcrumbPage className="text-slate-700">Users</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap justify-between gap-2 mb-3">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search users..."
            className="pl-9 h-9 text-[11px] font-normal border-slate-200 rounded-lg bg-white"
          />
        </div>
        <div>
          <Button
            onClick={() => {
              setType("create");
              setIsOpen(true);
            }}
            className="bg-pink-500 hover:bg-pink-600 text-white h-9 text-[11px] font-normal rounded-lg"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add User
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 min-w-0">
        {loading ? (
          [...Array(8)].map((_, i) => <UserCardSkeleton key={i} />)
        ) : filteredUsers?.length > 0 ? (
          filteredUsers?.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              handleOpenEdit={handleOpenEdit}
              handleOpenPasswordUpdate={handleOpenPasswordUpdate}
              refresh={fetchUsers}
            />
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400 text-[11px] font-normal bg-white border border-slate-200/70 rounded-lg">
            No users found
          </div>
        )}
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
