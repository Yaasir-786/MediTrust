import React, { useEffect, useState } from "react";
import {
  Users,
  Package,
  Stethoscope,
  FlaskConical,
  ShoppingBag,
  Calendar,
  DollarSign,
  TrendingUp,
  Search,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  MoreVertical,
  ChevronDown,
} from "lucide-react";
import Card from "../../components/common/Card";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Sidebar from "../../components/common/Sidebar";
import AddProductModal from "./AddProductModal";
import VerificationModal from "./VerificationModal";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import adminService from "../../services/adminService";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";
import LoaderScreen from "../../components/common/Loader";
import AdminSidebar, { buildAdminCounts } from "../../components/admin/AdminSidebar";
import { useLocation, useNavigate } from "react-router-dom";
import { logoutUser } from "../../features/auth/authSlice";

export default function AdminAllUsersPage({ onNavigate }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  let { pathname } = useLocation();
  let currentPath = pathname.split("/")[pathname.split("/").length - 1];

  const [activeSection, setActiveSection] = useState("Users");
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [verificationTarget, setVerificationTarget] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const { data, isLoading, isSuccess, isError, error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminService.fetchAdminData(user?.token),
    enabled: !!user?.token,
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, isActive }) =>
      adminService.updateUser({ token: user?.token, userId, isActive }),
    onSuccess: (_, variables) => {
      toast.success(variables.isActive ? "User unblocked." : "User blocked.");
      setSelectedUser(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
    onError: (err) => {
      if (err?.response?.status === 401) {
        localStorage.removeItem("user");
        dispatch(logoutUser());
        navigate("/login");
        return;
      }
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not update the user.",
      );
    },
  });

  const handleToggleUser = () => {
    if (!selectedUser) return;

    if (selectedUser.isActive) {
      const confirmed = window.confirm(
        `Block ${selectedUser.name}? They will be logged out and cannot log in until unblocked.`,
      );
      if (!confirmed) return;
    }

    updateUserMutation.mutate({
      userId: selectedUser._id,
      isActive: !selectedUser.isActive,
    });
  };

  useEffect(() => {
    if (isError && error) {
      toast.error(error.response?.data?.message || error.message);
    }
  }, [isError, error, data, isSuccess]);

  if (isLoading) {
    return <LoaderScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <AdminSidebar counts={buildAdminCounts(data)} />

      {/* Main Admin Area */}
      <main className="flex-1 p-6 sm:p-10 space-y-8 overflow-x-hidden">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 capitalize">
              {currentPath.toUpperCase()} OVERVIEW
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Live hospital operations, verification workflows, and
              pharmaceutical stock control.
            </p>
          </div>
        </div>

        {/* Table Container Card */}
        <Card className="p-6 border-slate-200 shadow-xs space-y-4">
          {/* Table Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={`Search ${activeSection}...`}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* DYNAMIC DATA TABLE BY SECTION */}
          <div className="overflow-x-auto">
            {/* 6. USERS TABLE */}
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Portal Role</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.users?.map((row) => (
                  <tr
                    key={row._id}
                    className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {row.name}
                    </td>
                    <td className="py-3 px-4">{row.email}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-700">
                        {row.userType}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {row.createdAt
                        ? new Date(row.createdAt).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={row.isActive ? "success" : "danger"}
                        size="sm"
                        dot>
                        {row.isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(row)}
                        title="User actions"
                        aria-label="User actions"
                        className="text-slate-400 hover:text-slate-600 p-1">
                        <MoreVertical className="w-4 h-4 ml-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      {/* MODAL: USER DETAILS */}
      <Modal
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="User Details"
        subtitle={selectedUser?.name}
        maxWidth="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedUser(null)}>
              Close
            </Button>
            {selectedUser?.userType !== "ADMIN" &&
              selectedUser?.email !== user?.email && (
                <Button
                  variant={selectedUser?.isActive ? "danger" : "primary"}
                  size="sm"
                  disabled={updateUserMutation.isPending}
                  onClick={handleToggleUser}>
                  {updateUserMutation.isPending
                    ? "Updating…"
                    : selectedUser?.isActive
                      ? "Block User"
                      : "Unblock User"}
                </Button>
              )}
          </>
        }>
        <div className="space-y-2 text-xs">
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Name</span>
            <span className="font-semibold text-slate-800 text-right break-words">
              {selectedUser?.name || "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Email</span>
            <span className="font-semibold text-slate-800 text-right break-words">
              {selectedUser?.email || "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Phone</span>
            <span className="font-semibold text-slate-800 text-right">
              {selectedUser?.phone || "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Address</span>
            <span className="font-semibold text-slate-800 text-right break-words">
              {selectedUser?.address || "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Age</span>
            <span className="font-semibold text-slate-800 text-right">
              {selectedUser?.age ?? "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Gender</span>
            <span className="font-semibold text-slate-800 text-right">
              {selectedUser?.gender || "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">User Type</span>
            <span className="font-semibold text-slate-800 text-right">
              {selectedUser?.userType || "—"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Status</span>
            <Badge
              variant={selectedUser?.isActive ? "success" : "danger"}
              size="sm"
              dot>
              {selectedUser?.isActive ? "ACTIVE" : "INACTIVE"}
            </Badge>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-400">Joined</span>
            <span className="font-semibold text-slate-800 text-right">
              {selectedUser?.createdAt
                ? new Date(selectedUser.createdAt).toLocaleDateString("en-IN")
                : "—"}
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
