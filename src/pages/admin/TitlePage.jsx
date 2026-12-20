import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { titleAPI, genderAPI } from "../../services/api";
import { motion } from "motion/react";
import { showToast } from "../../components/utils/Toast";
import { HashLoader } from "react-spinners";

export default function TitlePage() {
  const [titles, setTitles] = useState([]);
  const [gender, setGender] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentTitle, setCurrentTitle] = useState(null);
  const [formData, setFormData] = useState({ name: "", gender: "" });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Loading states
  const [loadingData, setLoadingData] = useState(true); // initial fetch
  const [loadingSave, setLoadingSave] = useState(false); // create/update
  const [loadingDelete, setLoadingDelete] = useState(false); // delete

  /* ================= FETCH ================= */
  const fetchTitles = async () => {
    try {
      setLoadingData(true);
      const res = await titleAPI.getAll();
      setTitles(res.result || []);
      const response = await genderAPI.getAll();
      setGender(response.result || []);
    } catch (err) {
      showToast(
        err?.message || "Failed to load titles",
        "error"
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchTitles();
  }, []);

  /* ================= HANDLERS ================= */
  const handleAdd = () => {
    setCurrentTitle(null);
    setFormData({ name: "", gender: "" });
    setIsDialogOpen(true);
  };

  const handleEdit = (title) => {
    setCurrentTitle(title);
    setFormData({ name: title.name, gender: title.gender?._id || "" });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showToast("Title name is required", "error");
      return;
    }
    setLoadingSave(true);
    try {
      const payload = { name: formData.name, gender: formData.gender };
      if (currentTitle) {
        const res = await titleAPI.update(currentTitle._id, payload);
        const selectedGender = gender.find((g) => g._id === payload.gender);
        setTitles((prev) =>
          prev.map((t) =>
            t._id === currentTitle._id
              ? { ...res.result, gender: selectedGender }
              : t
          )
        );
        showToast("Title updated successfully", "success");
      } else {
        const res = await titleAPI.create(payload);
        const selectedGender = gender.find((g) => g._id === payload.gender);
        setTitles((prev) => [
          ...prev,
          { ...res.result, gender: selectedGender },
        ]);
        showToast("Title successfully created", "success");
      }
      setIsDialogOpen(false);
    } catch (err) {
      showToast(err?.message || "Save failed", "error");
    } finally {
      setLoadingSave(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setLoadingDelete(true);
    try {
      await titleAPI.delete(deleteTarget._id);
      setTitles((prev) => prev.filter((t) => t._id !== deleteTarget._id));
      showToast("Title deleted successfully", "success");
    } catch (err) {
      showToast(err?.message || "Delete failed", "error");
    } finally {
      setLoadingDelete(false);
      setIsDeleteDialogOpen(false);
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
      {/* ===== HEADER ===== */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl text-emerald-500 font-bold">
            Title Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage voting titles and categories
          </p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-emerald-400 hover:bg-cyan-500/90 text-primary-foreground cursor-pointer flex items-center gap-2"
          disabled={loadingSave || loadingDelete}
        >
          <Plus className="w-4 h-4" /> Add Title
        </Button>
      </div>

      {/* ===== TABLE ===== */}
      {loadingData ? (
        <div className="flex justify-center items-center h-screen">
          <HashLoader color="#26c017" size={50} speedMultiplier={3} />
        </div>
      ) : (
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="text-cyan-600 font-extrabold text-lg">
                  <TableHead className="w-20">No.</TableHead>
                  <TableHead className="w-40">Title Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right w-32">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {titles.map((title, index) => (
                  <TableRow key={title._id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{title.name}</TableCell>
                    <TableCell className="capitalize">
                      {title.gender?.name}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          className="text-amber-600 cursor-pointer hover:bg-amber-200"
                          size="sm"
                          onClick={() => handleEdit(title)}
                          disabled={loadingSave || loadingDelete}
                        >
                          {loadingSave && currentTitle?._id === title._id ? (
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
                            setDeleteTarget(title);
                            setIsDeleteDialogOpen(true);
                          }}
                          className="text-destructive hover:bg-red-300 text-red-800 cursor-pointer"
                          disabled={loadingSave || loadingDelete}
                        >
                          {loadingDelete && deleteTarget?._id === title._id ? (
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
          </CardContent>
        </Card>
      )}

      {/* ===== ADD/EDIT DIALOG ===== */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg">
          <DialogHeader>
            <DialogTitle>
              {currentTitle ? "Edit Title" : "Add New Title"}
            </DialogTitle>
            <DialogDescription>
              {currentTitle
                ? "Update the title information"
                : "Enter the new title name"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title Name</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Mr. Fresher"
                disabled={loadingSave}
              />
            </div>

            <div className="space-y-2">
              <Label>Gender</Label>
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData({ ...formData, gender: e.target.value })
                }
                className="w-full pl-5 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none bg-white"
                disabled={loadingSave}
              >
                <option value="">Select Gender</option>
                {gender.map((gen) => (
                  <option key={gen._id} value={gen._id}>
                    {gen.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              className="hover:bg-yellow-300/90 cursor-pointer"
              onClick={() => setIsDialogOpen(false)}
              disabled={loadingSave}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-emerald-400 hover:bg-cyan-500/90 cursor-pointer text-primary-foreground"
              disabled={loadingSave}
            >
              {loadingSave ? "Saving..." : currentTitle ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== DELETE DIALOG ===== */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteTarget?.name}"?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              className="cursor-pointer hover:bg-yellow-300/90"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={loadingDelete}
            >
              Cancel
            </Button>
            <Button
              className="bg-red-500 hover:bg-red-600 text-white cursor-pointer flex items-center justify-center"
              onClick={handleDelete}
              disabled={loadingDelete}
            >
              {loadingDelete ? (
                <HashLoader color="#26c017" size={20} speedMultiplier={3} />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
