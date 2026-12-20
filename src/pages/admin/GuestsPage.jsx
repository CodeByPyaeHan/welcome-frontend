import React, { useState, useEffect } from "react";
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
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { motion } from "motion/react";
import { guestAPI } from "../../services/api"; // your backend API service
import { showToast } from "../../components/utils/Toast";
import { HashLoader } from "react-spinners";

import { FaArrowUpAZ, FaArrowDownZA } from "react-icons/fa6";
export default function GuestsPage() {
  const [loading, setLoading] = useState(false); // fetch/loading state
  const [loadingAction, setLoadingAction] = useState(null); // save/delete state
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [allGuests, setAllGuests] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentGuest, setCurrentGuest] = useState(null);
  const [filteredGuests, setFilteredGuests] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    field: "name",
    direction: "asc", // asc | desc
  });

  const pageSize = 15;

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Fetch guests from backend
  const fetchGuests = async () => {
    try {
      setLoading(true);
      const res = await guestAPI.getAll(); // ⚠️ no page
      setAllGuests(res.result);
      setFilteredGuests(res.result);
      setTotalPages(Math.ceil(res.result.length / pageSize));
    } catch (err) {
      showToast(err?.message || "Failed to load guests", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);
  useEffect(() => {
    let data = [...allGuests];

    // 🔍 Search
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (g) =>
          (g.name || "").toLowerCase().includes(q) ||
          String(g.phone || "").includes(search)
      );
    }

    // 🔃 Sorting
    if (sortConfig.field) {
      data.sort((a, b) => {
        const aVal = String(a[sortConfig.field] || "").toLowerCase();
        const bVal = String(b[sortConfig.field] || "").toLowerCase();

        if (sortConfig.direction === "asc") {
          return aVal.localeCompare(bVal);
        }
        return bVal.localeCompare(aVal);
      });
    }

    setFilteredGuests(data);
    setPage(1);
    setTotalPages(Math.ceil(data.length / pageSize));
  }, [search, sortConfig, allGuests]);

  const paginatedGuests = filteredGuests.slice(
    (page - 1) * pageSize,
    page * pageSize
  );
  const toggleSort = (field) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return {
        field,
        direction: "asc",
      };
    });
  };

  // Open dialog for creating new guest
  const handleAdd = () => {
    setCurrentGuest(null);
    setFormData({
      name: "",
      phone: "",
    });
    setIsDialogOpen(true);
  };

  // Open dialog for editing guest
  const handleEdit = (guest) => {
    setCurrentGuest(guest);
    setFormData({
      id: guest._id,
      name: guest.name || "",
      phone: guest.phone || "",
    });
    setIsDialogOpen(true);
  };

  // Save guest (create or update)
  const handleSave = async () => {
    try {
      setLoadingAction("save");
      const name = formData.name.trim();
      const phone = formData.phone.trim();

      if (!/^09\d{7,9}$/.test(phone)) {
        showToast("Phone number must start with 09 and contain 9 to 11 digits", "warning");
        return;
      }

      if (currentGuest) {
        await guestAPI.update({ id: formData.id, name, phone });
        showToast("Guest updated successfully", "success");
      } else {
        await guestAPI.create({ name, phone });
        showToast("Guest created successfully", "success");
      }
      setIsDialogOpen(false);
      fetchGuests(); // refresh list
    } catch (err) {
      showToast(err?.message || "Operation failed", "error");
    } finally {
      setLoadingAction(null);
    }
  };

  // Delete guest
  const handleDelete = async () => {
    try {
      setLoadingAction("delete");
      await guestAPI.delete(deleteTarget._id);
      setIsDeleteDialogOpen(false);
      fetchGuests(); // refresh list
      showToast("Guest deleted successfully", "success");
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
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl text-emerald-500 font-bold">
            Guest Management
          </h1>
          <p className="text-muted-foreground mt-1">Manage guest users</p>
        </div>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by name..."
            value={search}
            className="border border-gray-500"
            onChange={(e) => setSearch(e.target.value)}
          />
          {loadingAction === "save" ? (
            <HashLoader color="#26c017" size={20} speedMultiplier={3} />
          ) : (
            <Button
              onClick={handleAdd}
              className="bg-emerald-400 hover:bg-cyan-500/90 text-primary-foreground flex items-center cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Guest
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent>
          {loading && loadingAction !== "save" ? (
            <div className="flex justify-center items-center py-4">
              <HashLoader color="#26c017" speedMultiplier={3} />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="text-cyan-600 font-extrabold text-lg">
                    <TableHead className="w-20">No.</TableHead>
                    <TableHead
                      className="cursor-pointer w-55 select-none"
                      onClick={() => toggleSort("name")}
                    >
                      <div className="flex items-center gap-1">
                        Name
                        {sortConfig.field === "name" ? (
                          sortConfig.direction === "asc" ? (
                            <FaArrowUpAZ className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <FaArrowDownZA className="w-5 h-5 text-emerald-600" />
                          )
                        ) : (
                          <FaArrowUpAZ className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right w-32">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedGuests.map((guest, index) => (
                    <TableRow key={guest._id}>
                      <TableCell>{(page - 1) * pageSize + index + 1}</TableCell>

                      <TableCell>{guest.name}</TableCell>
                      <TableCell>{guest.phone || "—"}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            guest.status === 1
                              ? "bg-emerald-300"
                              : "bg-yellow-300"
                          }
                        >
                          {guest.status === 1 ? "Voted" : "Not Voted"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            className="text-amber-600 cursor-pointer hover:bg-amber-200"
                            size="sm"
                            onClick={() => handleEdit(guest)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeleteTarget(guest);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="text-red-700 hover:bg-red-200 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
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
                    disabled={page <= 1}
                    className="bg-amber-400 hover:bg-amber-600 cursor-pointer"
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    disabled={page >= totalPages}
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

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {currentGuest ? "Edit Guest" : "Add New Guest"}
            </DialogTitle>
            <DialogDescription>
              {currentGuest
                ? "Update the guest information"
                : "Enter the new guest details"}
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
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="09xxxxxxxxx"
              />
              <p className="text-xs text-muted-foreground">
                Must start with 09 (9 to 11 digits total).
              </p>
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
                  className="cursor-pointer hover:bg-yellow-300/90"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={loadingAction === "save"}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="bg-emerald-400 hover:bg-cyan-500/90 text-white cursor-pointer"
                  disabled={loadingAction === "save"}
                >
                  {currentGuest ? "Update" : "Create"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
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
                  className="cursor-pointer hover:bg-yellow-300/90"
                  onClick={() => setIsDeleteDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-red-500 hover:bg-red-600 text-white cursor-pointer"
                  onClick={handleDelete}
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
