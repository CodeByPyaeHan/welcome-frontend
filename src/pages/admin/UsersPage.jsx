import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Badge } from "../../components/ui/badge";
import { Plus, Pencil, Trash2, ArrowUpDown } from "lucide-react";
import { motion } from "motion/react";
import { userAPI } from "../../services/api"; // your backend API service
import { showToast } from "../../components/utils/Toast";
import { FaArrowUpAZ } from "react-icons/fa6";
import Spinner from "../../components/utils/Spinner";
import { HashLoader } from "react-spinners";
export default function UsersPage() {
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null); // new: track button loading
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const [sortConfig, setSortConfig] = useState({
    field: null,
    direction: "asc",
  });

  const [filters, setFilters] = useState({
    academicLevel: "",
    role: "",
    status: "",
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    academicLevel: "",
    role: "NORMAL",
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Fetch ALL users
  const fetchAllUsers = async () => {
    try {
      setLoading(true);
      setLoadingAction("retrieve");
      const res = await userAPI.getAll();
      setAllUsers(res?.result || []);
    } catch {
      showToast("Failed to load users", "error");
    } finally {
      setLoading(false);
      setLoadingAction(null);
    }
  };

  useEffect(() => {
    fetchAllUsers();
  }, []);

  // Sorting toggle
  const toggleSort = (field) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return { field: null, direction: "asc" };
      }
      return { field, direction: "asc" };
    });
  };

  const processedUsers = useMemo(() => {
    let data = [...allUsers];

    if (search.trim()) {
      const keyword = search.toLowerCase();
      data = data.filter((u) => {
        const name = String(u.name || "").toLowerCase();
        const phone = String(u.phone || "").toLowerCase();
        const email = String(u.email || "").toLowerCase();
        return name.includes(keyword) || phone.includes(keyword) || email.includes(keyword);
      });
    }

    if (filters.academicLevel) {
      data = data.filter((u) => u.academicLevel === filters.academicLevel);
    }
    if (filters.role) {
      data = data.filter((u) => u.role === filters.role);
    }
    if (filters.status !== "") {
      data = data.filter((u) => String(u.status) === filters.status);
    }

    if (sortConfig.field) {
      const field = sortConfig.field;
      data.sort((a, b) =>
        String(a[field] || "").toLowerCase().localeCompare(String(b[field] || "").toLowerCase())
      );
    }

    return data;
  }, [allUsers, search, filters, sortConfig]);

  const totalPages = Math.ceil(processedUsers.length / perPage);
  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * perPage;
    return processedUsers.slice(start, start + perPage);
  }, [processedUsers, page]);

  // Add User
  const handleAdd = () => {
    setCurrentUser(null);
    setFormData({ name: "", email: "", phone: "", academicLevel: "", role: "NORMAL" });
    setIsDialogOpen(true);
  };

  // Edit User
  const handleEdit = (user) => {
    setCurrentUser(user);
    setFormData({
      id: user._id,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      academicLevel: user.academicLevel || "",
      role: user.role || "NORMAL",
    });
    setIsDialogOpen(true);
  };

  // Save User
  const handleSave = async () => {
    try {
      setLoadingAction("save");
      const phone = String(formData.phone || "").trim();
      const payload = {
        ...formData,
        phone,
        // Backend currently requires email; keep compatibility by preserving existing
        // email or generating a deterministic placeholder when only phone is provided.
        email:
          String(formData.email || "").trim() ||
          (phone ? `${phone}@phone.local` : ""),
      };

      if (currentUser) {
        await userAPI.update(payload);
        showToast("User updated successfully", "success");
      } else {
        await userAPI.create(payload);
        showToast("User created successfully", "success");
      }
      setIsDialogOpen(false);
      fetchAllUsers();
    } catch (err) {
      showToast(err?.message || "Operation failed", "error");
    } finally {
      setLoadingAction(null);
    }
  };

  // Delete User
  const handleDelete = async () => {
    try {
      setLoadingAction("delete");
      await userAPI.delete(deleteTarget._id);
      setIsDeleteDialogOpen(false);
      fetchAllUsers();
      showToast("User deleted successfully", "success");
    } catch (err) {
      showToast(err?.message || "Delete failed", "error");
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl text-emerald-500 font-bold">
            User Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage registered users and phone numbers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by name or phone..."
            value={search}
            className="border border-gray-500"
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && setPage(1)}
          />
          {loadingAction === "save" ? (
            <HashLoader color="#26c017" size={20} speedMultiplier={3} />
          ) : (
            <Button
              onClick={handleAdd}
              disabled={loadingAction === "save" || loadingAction === "delete"}
              className="bg-emerald-400 hover:bg-cyan-500/90 text-primary-foreground flex items-center cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent>
          {loading && loadingAction === "retrieve" ? (
            <div className="flex justify-center items-center">
              {" "}
              <HashLoader color="#26c017" speedMultiplier={3} />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="text-cyan-600 font-extrabold text-lg">
                    <TableHead className="w-20">No.</TableHead>
                    <TableHead
                      className="cursor-pointer w-55"
                      onClick={() => toggleSort("name")}
                    >
                      <div className="flex items-center gap-1">
                        Name
                        <FaArrowUpAZ
                          className={`w-5 h-5 ${
                            sortConfig.field === "name"
                              ? "text-emerald-600"
                              : "text-gray-400"
                          }`}
                        />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => toggleSort("phone")}
                    >
                      <div className="flex items-center gap-1">
                        Phone
                        <FaArrowUpAZ
                          className={`w-5 h-5 ${
                            sortConfig.field === "phone"
                              ? "text-emerald-600"
                              : "text-gray-400"
                          }`}
                        />
                      </div>
                    </TableHead>
                    <TableHead>
                      <select
                        className="bg-transparent outline-none"
                        value={filters.academicLevel}
                        onChange={(e) => {
                          setPage(1);
                          setFilters({
                            ...filters,
                            academicLevel: e.target.value,
                          });
                        }}
                      >
                        <option value="">All Academic</option>
                        <option value="First-Year">First-Year</option>
                        <option value="Second-Year">Second-Year</option>
                        <option value="Third-Year">Third-Year</option>
                        <option value="Fourth-Year(Jr)">Fourth-Year(Jr)</option>
                        <option value="Fourth-Year(Sr)">Fourth-Year(Sr)</option>
                        <option value="Fifth-Year">Fifth-Year</option>
                        <option value="Master">Master</option>
                        <option value="Teacher">Teacher</option>
                      </select>
                    </TableHead>
                    <TableHead>
                      <select
                        className="bg-transparent outline-none"
                        value={filters.role}
                        onChange={(e) => {
                          setPage(1);
                          setFilters({ ...filters, role: e.target.value });
                        }}
                      >
                        <option value="">Role</option>
                        <option value="NORMAL">NORMAL</option>
                        <option value="SUBADMIN">SUBADMIN</option>
                      </select>
                    </TableHead>
                    <TableHead>
                      <select
                        className="bg-transparent outline-none"
                        value={filters.status}
                        onChange={(e) => {
                          setPage(1);
                          setFilters({ ...filters, status: e.target.value });
                        }}
                      >
                        <option value="">Status</option>
                        <option value="1">Voted</option>
                        <option value="0">Not Voted</option>
                      </select>
                    </TableHead>
                    <TableHead className="text-right w-32">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {paginatedUsers.map((user, index) => (
                    <TableRow key={user._id}>
                      <TableCell>{(page - 1) * perPage + index + 1}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.phone || "-"}</TableCell>
                      <TableCell>{user.academicLevel}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            user.status === 1
                              ? "bg-emerald-300"
                              : "bg-yellow-300"
                          }
                        >
                          {user.status === 1 ? "Voted" : "Not Voted"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            className="text-amber-600 cursor-pointer hover:bg-amber-200"
                            size="sm"
                            onClick={() => handleEdit(user)}
                            disabled={
                              loadingAction === "save" ||
                              loadingAction === "delete"
                            }
                          >
                            {loadingAction === "save" &&
                            currentUser?._id === user._id ? (
                              <HashLoader
                                color="#26c017"
                                size={20}
                                speedMultiplier={3}
                              />
                            ) : (
                              <Pencil className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeleteTarget(user);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="text-red-700 hover:bg-red-200 cursor-pointer"
                            disabled={
                              loadingAction === "save" ||
                              loadingAction === "delete"
                            }
                          >
                            {loadingAction === "delete" &&
                            deleteTarget?._id === user._id ? (
                              <HashLoader
                                color="#26c017"
                                size={20}
                                speedMultiplier={3}
                              />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    disabled={page <= 1 || loadingAction}
                    className="bg-amber-400 hover:bg-amber-600 cursor-pointer"
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    disabled={page >= totalPages || loadingAction}
                    className="bg-emerald-400 hover:bg-emerald-600 cursor-pointer"
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {currentUser ? "Edit User" : "Add New User"}
            </DialogTitle>
            <DialogDescription>
              {currentUser
                ? "Update the user information"
                : "Enter the new user details"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                placeholder="09xxxxxxxxx"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email (optional, legacy)</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="academicLevel">Academic Level</Label>
              <select
                id="academicLevel"
                value={formData.academicLevel}
                onChange={(e) =>
                  setFormData({ ...formData, academicLevel: e.target.value })
                }
                className="w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Select Academic Level</option>
                <option value="First-Year">First-Year</option>
                <option value="Second-Year">Second-Year</option>
                <option value="Third-Year">Third-Year</option>
                <option value="Fourth-Year(Jr)">Fourth-Year(Jr)</option>
                <option value="Fourth-Year(Sr)">Fourth-Year(Sr)</option>
                <option value="Fifth-Year">Fifth-Year</option>
                <option value="Master">Master</option>
                <option value="Teacher">Teacher</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className="w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="NORMAL">NORMAL</option>
                <option value="SUBADMIN">SUBADMIN</option>
              </select>
            </div>
          </div>
          <DialogFooter className="flex justify-end gap-2">
            {loadingAction === "save" ? (
              <div className="flex justify-center items-center w-full">
                <HashLoader color="#26c017" size={20} speedMultiplier={3} />
              </div>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="cursor-pointer hover:bg-yellow-300/90"
                  disabled={loadingAction === "save"}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="bg-emerald-400 hover:bg-cyan-500/90 text-white cursor-pointer flex items-center justify-center gap-2"
                  disabled={loadingAction === "save"}
                >
                  {currentUser ? "Update" : "Create"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteTarget?.name}"?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-2">
            {loadingAction === "delete" ? (
              <div className="flex items-center justify-center w-full">
                <HashLoader color="#26c017" size={20} speedMultiplier={3} />
              </div>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteDialogOpen(false)}
                  className="cursor-pointer hover:bg-yellow-300/90"
                  disabled={loadingAction === "delete"}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-red-500 hover:bg-red-600 text-white cursor-pointer flex items-center justify-center"
                  onClick={handleDelete}
                  disabled={loadingAction === "delete"}
                >
                  Delete
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
