import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, Eye, EyeOff, KeyRound } from "lucide-react";

import customToast from "../../../components/customToast";
import { UserService } from "../../../services/UserService";

export function UpdatePasswordDialog({
  isOpen,
  handleClose,
  selectedUser,
  onRefresh,
}) {
  const [formData, setFormData] = useState({
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setFormData({
      password: "",
    });
    setShowPassword(false);
  };

  const handleDialogClose = () => {
    resetForm();
    handleClose?.();
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.password.trim()) {
      customToast.error("Required Field", "Please enter a new password.");
      return;
    }

    try {
      setIsLoading(true);

      const res = await UserService().updateByIdPut(selectedUser?._id, {
        password: formData.password,
      });

      if (!res?.data?.success) {
        throw new Error(res?.data?.message || "Failed to update password");
      }

      customToast.success("Success", "Password updated successfully");

      onRefresh?.();
      handleDialogClose();
    } catch (error) {
      customToast.error(
        "Error",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent className="sm:max-w-[450px] rounded-lg p-0 overflow-hidden border border-slate-200/70">
        <form onSubmit={handleSave}>
          <DialogHeader className="p-4 pb-2">
            <div className="flex items-center gap-3 border-b pb-3">
              <div className="p-1.5 rounded-lg bg-pink-50 border border-pink-100 text-pink-600">
                <KeyRound className="w-4 h-4" />
              </div>

              <DialogTitle className="text-[13px] font-normal text-slate-800">
                Update Password
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="p-4 pt-2 bg-white">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400">
                New Password
              </Label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />

                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      password: e.target.value,
                    })
                  }
                  className="pl-9 pr-9 h-9 rounded-lg text-[11px] font-normal text-slate-600 bg-white border-slate-200"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="text-[11px] font-normal text-slate-400 mt-2">
                Enter a new password for this user.
              </p>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="p-4 pt-3 bg-white border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              onClick={handleDialogClose}
              className="h-9 rounded-lg text-[11px] font-normal text-slate-500 px-4"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isLoading}
              className="bg-pink-500 hover:bg-pink-600 text-white h-9 px-5 rounded-lg text-[11px] font-normal transition-colors"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Update Password"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
