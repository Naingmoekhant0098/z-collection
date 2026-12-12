import React, { useState } from "react";
import { Badge } from "../../../components/ui/badge";
import { Calendar, Edit2, LockKeyhole, Trash2 } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { cn } from "@/lib/utils";
import { DeleteAccountConfirmation } from "../../../components/admin/Dialogs/deleteAccount";
import { UserService } from "../../../services/UserService";
import customToast from "../../../components/customToast";

function UserCard({ user, handleOpenEdit, handleOpenPasswordUpdate, refresh }) {
  const [isDeleteShow, setIsDeleteShow] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isActive = user?.status?.toLowerCase() === "active";
  const joined = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-GB")
    : "-";

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const res = await UserService().deleteById(user._id);
      if (res?.status || res?.data?.success) {
        customToast.success("User Deleted Successfully");
        setIsDeleteShow(false);
        refresh?.();
      } else {
        customToast.error("Failed to delete user");
      }
    } catch {
      customToast.error("Failed to delete user");
    } finally {
      setIsDeleting(false);
    }
  };

  const iconBtn =
    "flex-1 h-8 rounded-lg border border-slate-200 text-slate-400 hover:text-pink-600 hover:border-pink-200 shadow-none";

  return (
    <div className="group bg-white p-4 rounded-lg border border-slate-200/70 hover:border-pink-200 transition-colors flex flex-col justify-between min-w-0">
      <div className="flex items-start gap-3 min-w-0">
        <div className="relative shrink-0">
          <div className="h-10 w-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-[12px] font-normal">
            {user?.name?.charAt(0)}
          </div>
          <span
            className={cn(
              "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white",
              isActive ? "bg-emerald-500" : "bg-rose-500"
            )}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-normal text-slate-800 truncate">
              {user?.name}
            </h3>
            <Badge
              variant="outline"
              className="text-[10px] font-normal capitalize px-1.5 py-0 bg-pink-50 text-pink-600 border-pink-100 shrink-0"
            >
              {user?.role}
            </Badge>
          </div>

          <p className="text-[11px] font-normal text-slate-400 truncate mt-0.5">
            {user?.email}
          </p>
          <div className="flex items-center gap-1 text-[11px] font-normal text-slate-400 mt-1">
            <Calendar size={10} />
            {joined}
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-3 border-t border-slate-100 pt-3">
        <Button
          variant="outline"
          size="sm"
          title="Update password"
          onClick={() => handleOpenPasswordUpdate(user)}
          className={iconBtn}
        >
          <LockKeyhole size={12} />
        </Button>

        <Button
          variant="outline"
          size="sm"
          title="Edit user"
          onClick={() => handleOpenEdit(user)}
          className={iconBtn}
        >
          <Edit2 size={12} />
        </Button>

        <Button
          variant="outline"
          size="sm"
          title="Delete user"
          onClick={() => setIsDeleteShow(true)}
          className="flex-1 h-8 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 shadow-none"
        >
          <Trash2 size={12} />
        </Button>
      </div>

      <DeleteAccountConfirmation
        isOpen={isDeleteShow}
        data={user}
        loading={isDeleting}
        handleClose={() => setIsDeleteShow(false)}
        handleDelete={handleDelete}
      />
    </div>
  );
}

export default UserCard;
