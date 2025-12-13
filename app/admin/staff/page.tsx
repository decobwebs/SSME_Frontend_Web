"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

interface Staff {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function StaffManagementPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [filteredStaff, setFilteredStaff] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [viewingAttendanceStaff, setViewingAttendanceStaff] =
    useState<Staff | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<any[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff",
  });

  useEffect(() => {
    // Get user info
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole")?.toLowerCase();
    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role);

    // Check if user is admin
    if (role !== "admin" && role !== "super_admin") {
      alert("Access denied. Admin privileges required.");
      router.push("/dashboard");
      return;
    }
    fetchStaffList();
  }, []);

  useEffect(() => {
    filterStaff();
  }, [staffList, searchQuery, roleFilter, statusFilter]);

  const fetchStaffList = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/");
        return;
      }

      const response = await fetch("/api/staff/list", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStaffList(data);
      } else {
        console.error("Failed to fetch staff list");
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterStaff = () => {
    let filtered = [...staffList];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (staff) =>
          staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          staff.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Role filter
    if (roleFilter !== "all") {
      filtered = filtered.filter(
        (staff) => staff.role.toLowerCase() === roleFilter.toLowerCase()
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((staff) =>
        statusFilter === "active" ? staff.is_active : !staff.is_active
      );
    }

    setFilteredStaff(filtered);
    setCurrentPage(1);
  };

  const handleAddStaff = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Staff member added successfully!");
        setShowAddModal(false);
        setFormData({ name: "", email: "", password: "", role: "staff" });
        fetchStaffList();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to add staff");
      }
    } catch (error) {
      alert("Error adding staff member");
    }
  };

  const handleToggleStatus = async (
    staffId: number,
    currentStatus: boolean
  ) => {
    const confirmMsg = currentStatus
      ? "Are you sure you want to deactivate this staff member?"
      : "Are you sure you want to activate this staff member?";

    if (!confirm(confirmMsg)) return;

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`/api/staff/${staffId}/toggle-status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert("Status updated successfully!");
        fetchStaffList();
      } else {
        alert("Failed to update status");
      }
    } catch (error) {
      alert("Error updating status");
    }
  };

  const handleDeleteStaff = async (staffId: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this staff member? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`/api/staff/${staffId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert("Staff member deleted successfully!");
        fetchStaffList();
      } else {
        alert("Failed to delete staff member");
      }
    } catch (error) {
      alert("Error deleting staff member");
    }
  };

  const handleUpdateStaff = async () => {
    if (!editingStaff) return;

    try {
      const token = localStorage.getItem("access_token");
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
      };

      // Only include password if it's been changed
      if (formData.password) {
        updateData.password = formData.password;
      }

      const response = await fetch(`/api/staff/${editingStaff.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        alert("Staff member updated successfully!");
        setEditingStaff(null);
        setFormData({ name: "", email: "", password: "", role: "staff" });
        fetchStaffList();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to update staff");
      }
    } catch (error) {
      alert("Error updating staff member");
      console.error("Update error:", error);
    }
  };

  const handleViewAttendance = async (staff: Staff) => {
    setViewingAttendanceStaff(staff);

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to fetch attendance history
      // const response = await fetch(`/api/admin/attendance/${staff.id}/history`, {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // const history = await response.json();
      // setAttendanceHistory(history);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      alert("Failed to load attendance history");
    }
  };

  const handleSelectAll = () => {
    if (selectedStaff.length === paginatedStaff.length) {
      setSelectedStaff([]);
    } else {
      setSelectedStaff(paginatedStaff.map((s) => s.id));
    }
  };

  const handleSelectStaff = (staffId: number) => {
    setSelectedStaff((prev) =>
      prev.includes(staffId)
        ? prev.filter((id) => id !== staffId)
        : [...prev, staffId]
    );
  };

  const handleBulkActivate = async () => {
    if (selectedStaff.length === 0) return;

    if (!confirm(`Activate ${selectedStaff.length} selected staff members?`))
      return;

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to bulk activate staff
      // await fetch(`/api/admin/staff/bulk/activate`, {
      //   method: "PATCH",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`
      //   },
      //   body: JSON.stringify({ staff_ids: selectedStaff })
      // });
      // alert(`${selectedStaff.length} staff members activated`);
      // setSelectedStaff([]);
      // fetchStaffList();
    } catch (error) {
      console.error("Bulk activate error:", error);
      alert("Failed to activate staff members");
    }
  };

  const handleBulkDeactivate = async () => {
    if (selectedStaff.length === 0) return;

    if (!confirm(`Deactivate ${selectedStaff.length} selected staff members?`))
      return;

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to bulk deactivate staff
      // await fetch(`/api/admin/staff/bulk/deactivate`, {
      //   method: "PATCH",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`
      //   },
      //   body: JSON.stringify({ staff_ids: selectedStaff })
      // });
      // alert(`${selectedStaff.length} staff members deactivated`);
      // setSelectedStaff([]);
      // fetchStaffList();
    } catch (error) {
      console.error("Bulk deactivate error:", error);
      alert("Failed to deactivate staff members");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedStaff.length === 0) return;

    if (
      !confirm(
        `Delete ${selectedStaff.length} selected staff members? This action cannot be undone.`
      )
    )
      return;

    try {
      const token = localStorage.getItem("access_token");
      // TODO: Implement actual API call to bulk delete staff
      // await fetch(`/api/admin/staff/bulk/delete`, {
      //   method: "DELETE",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`
      //   },
      //   body: JSON.stringify({ staff_ids: selectedStaff })
      // });
      // alert(`${selectedStaff.length} staff members deleted`);
      // setSelectedStaff([]);
      // fetchStaffList();
    } catch (error) {
      console.error("Bulk delete error:", error);
      alert("Failed to delete staff members");
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredStaff.length / itemsPerPage);
  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-600 dark:text-green-300">
        <span className="size-1.5 rounded-full bg-green-500"></span>
        Active
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-600 dark:text-red-300">
        <span className="size-1.5 rounded-full bg-red-500"></span>
        Inactive
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    if (typeof role !== "string") {
      return (
        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300">
          Unknown
        </span>
      );
    }
    const isAdmin = role.toLowerCase() === "admin";
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
          isAdmin
            ? "bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300"
            : "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
        }`}
      >
        {role}
      </span>
    );
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Sidebar */}
      <aside className="flex h-screen w-64 flex-col bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border-light dark:border-border-dark">
          <div className="text-primary size-8">
            <svg
              fill="none"
              viewBox="0 0 48 48"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                clipRule="evenodd"
                d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z"
                fillRule="evenodd"
              ></path>
              <path
                clipRule="evenodd"
                d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z"
                fillRule="evenodd"
              ></path>
            </svg>
          </div>
          <h2 className="text-text-primary-light dark:text-text-primary-dark text-lg font-bold">
            Smart Staff
          </h2>
        </div>
        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="flex flex-col gap-2">
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/admin"
            >
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-medium">Dashboard</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary"
              href="/admin/staff"
            >
              <span className="material-symbols-outlined">group</span>
              <p className="text-sm font-medium">Staff</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/tasks"
            >
              <span className="material-symbols-outlined">task_alt</span>
              <p className="text-sm font-medium">Tasks</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/admin/reports"
            >
              <span className="material-symbols-outlined">assessment</span>
              <p className="text-sm font-medium">Reports</p>
            </a>
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="/admin/announcements"
            >
              <span className="material-symbols-outlined">campaign</span>
              <p className="text-sm font-medium">Announcements</p>
            </a>
            <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"></a>
          </div>
          <div className="flex flex-col gap-2">
            <a
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-primary/10 hover:text-primary"
              href="#"
            >
              <span className="material-symbols-outlined">settings</span>
              <p className="text-sm font-medium">Settings</p>
            </a>
            <div className="flex gap-3 px-3 py-2">
              <div
                className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10"
                style={{
                  backgroundImage:
                    'url("https://cdn.usegalileo.ai/stability/97769c84-03d2-4aba-96c5-a8d72b81e99e.png")',
                }}
              ></div>
              <div className="flex flex-col">
                <p className="text-text-primary-light dark:text-text-primary-dark text-sm font-medium">
                  Admin User
                </p>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex-col overflow-y-auto">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-light dark:border-border-dark px-10 py-4 sticky top-0 bg-surface-light dark:bg-surface-dark z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin")}
              className="flex items-center gap-2 text-text-secondary-light dark:text-text-secondary-dark hover:text-primary"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              <span className="text-sm font-medium">Back to Dashboard</span>
            </button>
          </div>
          <div className="flex flex-1 justify-end gap-4">
            <button className="flex items-center justify-center size-10 rounded-lg bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <ProfileDropdown
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
            />
          </div>
        </header>

        <div className="p-6 md:p-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark mb-4">
            <a href="/admin" className="hover:text-primary">
              Dashboard
            </a>
            <span className="material-symbols-outlined text-xs">
              chevron_right
            </span>
            <span className="text-text-primary-light dark:text-text-primary-dark font-medium">
              Staff Management
            </span>
          </div>

          {/* Page Header */}
          <div className="flex flex-wrap justify-between gap-4 items-center mb-6">
            <div>
              <h1 className="text-text-primary-light dark:text-text-primary-dark text-3xl font-black">
                Staff Management
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm mt-1">
                Manage your team members, roles, and permissions
              </p>
            </div>
            <div className="flex gap-3">
              {selectedStaff.length > 0 && (
                <button
                  onClick={() => setShowBulkActions(!showBulkActions)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 text-white rounded-lg font-bold hover:bg-blue-600 transition-colors"
                >
                  <span className="material-symbols-outlined">checklist</span>
                  Bulk Actions ({selectedStaff.length})
                </button>
              )}
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition-colors"
              >
                <span className="material-symbols-outlined">add</span>
                Add Staff Member
              </button>
            </div>
          </div>

          {/* Bulk Actions Menu */}
          {showBulkActions && selectedStaff.length > 0 && (
            <div className="mb-6 bg-white dark:bg-[#233648] rounded-xl p-4 border border-gray-200 dark:border-[#324d67]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                  {selectedStaff.length} staff member
                  {selectedStaff.length > 1 ? "s" : ""} selected
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleBulkActivate}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">
                      check_circle
                    </span>
                    Activate All
                  </button>
                  <button
                    onClick={handleBulkDeactivate}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">
                      block
                    </span>
                    Deactivate All
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">
                      delete
                    </span>
                    Delete All
                  </button>
                  <button
                    onClick={() => {
                      setSelectedStaff([]);
                      setShowBulkActions(false);
                    }}
                    className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="flex flex-col gap-2 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6">
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-medium">
                Total Staff
              </p>
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold">
                {staffList.length}
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6">
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-medium">
                Active
              </p>
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold">
                {staffList.filter((s) => s.is_active).length}
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6">
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-medium">
                Admins
              </p>
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold">
                {
                  staffList.filter(
                    (s) =>
                      typeof s.role === "string" &&
                      s.role.toLowerCase() === "admin"
                  ).length
                }
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6">
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-medium">
                Inactive
              </p>
              <p className="text-text-primary-light dark:text-text-primary-dark text-3xl font-bold">
                {staffList.filter((s) => !s.is_active).length}
              </p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Search
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-light dark:text-text-secondary-dark">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Role
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Staff Table */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={
                          selectedStaff.length === paginatedStaff.length &&
                          paginatedStaff.length > 0
                        }
                        onChange={handleSelectAll}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                      Staff Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                      Joined Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-text-secondary-light dark:text-text-secondary-dark">
                            Loading staff...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : paginatedStaff.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-text-secondary-light dark:text-text-secondary-dark"
                      >
                        No staff members found
                      </td>
                    </tr>
                  ) : (
                    paginatedStaff.map((staff) => (
                      <tr
                        key={staff.id}
                        className={`hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors ${
                          selectedStaff.includes(staff.id)
                            ? "bg-blue-50 dark:bg-blue-900/20"
                            : ""
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedStaff.includes(staff.id)}
                            onChange={() => handleSelectStaff(staff.id)}
                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                              {staff.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                              {staff.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary-light dark:text-text-secondary-dark">
                          {staff.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getRoleBadge(staff.role)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(staff.is_active)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary-light dark:text-text-secondary-dark">
                          {new Date(staff.created_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                router.push(`/admin/staff/${staff.id}`)
                              }
                              className="p-2 rounded-lg hover:bg-primary/10 text-primary"
                              title="View Details"
                            >
                              <span className="material-symbols-outlined text-xl">
                                visibility
                              </span>
                            </button>
                            <button
                              onClick={() => {
                                setEditingStaff(staff);
                                setFormData({
                                  name: staff.name,
                                  email: staff.email,
                                  password: "",
                                  role: staff.role,
                                });
                              }}
                              className="p-2 rounded-lg hover:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                              title="Edit"
                            >
                              <span className="material-symbols-outlined text-xl">
                                edit
                              </span>
                            </button>
                            <button
                              onClick={() =>
                                handleToggleStatus(staff.id, staff.is_active)
                              }
                              className="p-2 rounded-lg hover:bg-orange-500/10 text-orange-600 dark:text-orange-400"
                              title={
                                staff.is_active ? "Deactivate" : "Activate"
                              }
                            >
                              <span className="material-symbols-outlined text-xl">
                                {staff.is_active ? "block" : "check_circle"}
                              </span>
                            </button>
                            <button
                              onClick={() => handleViewAttendance(staff)}
                              className="p-2 rounded-lg hover:bg-green-500/10 text-green-600 dark:text-green-400"
                              title="View Attendance"
                            >
                              <span className="material-symbols-outlined text-xl">
                                calendar_month
                              </span>
                            </button>
                            <button
                              onClick={() => handleDeleteStaff(staff.id)}
                              className="p-2 rounded-lg hover:bg-red-500/10 text-red-600 dark:text-red-400"
                              title="Delete"
                            >
                              <span className="material-symbols-outlined text-xl">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-border-light dark:border-border-dark">
                <div className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredStaff.length)}{" "}
                  of {filteredStaff.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/10"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/10"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                Add New Staff Member
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setFormData({
                    name: "",
                    email: "",
                    password: "",
                    role: "staff",
                  });
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setFormData({
                      name: "",
                      email: "",
                      password: "",
                      role: "staff",
                    });
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddStaff}
                  className="flex-1 px-4 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary/90"
                >
                  Add Staff
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#233648] rounded-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark mb-6">
              Edit Staff Member
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Password
                  <span className="text-text-secondary-light dark:text-text-secondary-dark text-xs ml-2">
                    (Leave blank to keep current password)
                  </span>
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter new password (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setEditingStaff(null);
                    setFormData({
                      name: "",
                      email: "",
                      password: "",
                      role: "staff",
                    });
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateStaff}
                  className="flex-1 px-4 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary/90"
                >
                  Update Staff
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attendance History Modal */}
      {viewingAttendanceStaff && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#233648] rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Attendance History
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  {viewingAttendanceStaff.name} ({viewingAttendanceStaff.email})
                </p>
              </div>
              <button
                onClick={() => {
                  setViewingAttendanceStaff(null);
                  setAttendanceHistory([]);
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-text-secondary-light dark:text-text-secondary-dark"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 dark:bg-[#111a22]">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        Check In
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        Check Out
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        Work Duration
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        IP Address
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-[#233648]">
                    {attendanceHistory.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-12 text-center text-text-secondary-light dark:text-text-secondary-dark"
                        >
                          No attendance records found
                        </td>
                      </tr>
                    ) : (
                      attendanceHistory.map((record, index) => (
                        <tr
                          key={index}
                          className="hover:bg-slate-50 dark:hover:bg-[#111a22] transition-colors"
                        >
                          <td className="px-6 py-4 text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
                            {new Date(record.date).toLocaleDateString("en-US", {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </td>
                          <td className="px-6 py-4 text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.check_in || "—"}
                          </td>
                          <td className="px-6 py-4 text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.check_out || "—"}
                          </td>
                          <td className="px-6 py-4 text-sm text-text-primary-light dark:text-text-primary-dark">
                            {record.work_duration}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                                record.status === "present"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                  : record.status === "late"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                  : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              }`}
                            >
                              {record.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-text-secondary-light dark:text-text-secondary-dark font-mono">
                            {record.ip_address || "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-xs text-green-800 dark:text-green-400 mb-1">
                    Present Days
                  </p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-300">
                    {
                      attendanceHistory.filter((r) => r.status === "present")
                        .length
                    }
                  </p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-xs text-yellow-800 dark:text-yellow-400 mb-1">
                    Late Days
                  </p>
                  <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-300">
                    {
                      attendanceHistory.filter((r) => r.status === "late")
                        .length
                    }
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-xs text-red-800 dark:text-red-400 mb-1">
                    Absent Days
                  </p>
                  <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                    {
                      attendanceHistory.filter((r) => r.status === "absent")
                        .length
                    }
                  </p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <p className="text-xs text-blue-800 dark:text-blue-400 mb-1">
                    Attendance Rate
                  </p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">
                    {attendanceHistory.length > 0
                      ? Math.round(
                          (attendanceHistory.filter(
                            (r) => r.status !== "absent"
                          ).length /
                            attendanceHistory.length) *
                            100
                        )
                      : 0}
                    %
                  </p>
                </div>
              </div>

              {/* Info Note */}
              <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">
                    info
                  </span>
                  <div>
                    {/* Note: This table will show real attendance records once the backend endpoint is ready. */}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-border-light dark:border-border-dark">
              <button
                onClick={() => {
                  setViewingAttendanceStaff(null);
                  setAttendanceHistory([]);
                }}
                className="w-full px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
