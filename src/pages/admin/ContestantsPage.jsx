import React, { useState, useEffect } from "react";
import { Card, CardContent } from "../../components/ui/card";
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
import { contestantAPI, genderAPI } from "../../services/api";
import { imageUrl } from "../../services/imageUrl";
import { motion } from "motion/react";
import { showToast } from "../../components/utils/Toast";
import { HashLoader } from "react-spinners";

const PLACEHOLDER = "/images/placeholder.png";

const showPicture = (contestant) =>
  imageUrl(contestant?.showImage || contestant?.images?.[0]) || PLACEHOLDER;

const votePicture = (contestant) =>
  imageUrl(
    contestant?.voteImage ||
      contestant?.images?.[contestant.images.length - 1]
  ) || PLACEHOLDER;

const emptyForm = {
  code: "",
  name: "",
  gender: "",
  showImage: "",
  voteImage: "",
  showFile: null,
  voteFile: null,
  showPreview: null,
  votePreview: null,
};

export default function ContestantsPage() {
  const [contestants, setContestants] = useState([]);
  const [gender, setGender] = useState([]);

  const [loading, setLoading] = useState(false); // fetch/loading state
  const [loadingAction, setLoadingAction] = useState(null); // save/delete state

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentContestant, setCurrentContestant] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  /* ================= FETCH ================= */
  const fetchContestants = async () => {
    setLoading(true);
    try {
      const res = await contestantAPI.getAll();
      setContestants(res.result);

      const response = await genderAPI.getAll();
      setGender(response.result);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContestants();
  }, []);

  useEffect(() => {
    return () => {
      if (formData.showPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(formData.showPreview);
      }
      if (formData.votePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(formData.votePreview);
      }
    };
  }, [formData.showPreview, formData.votePreview]);

  /* ================= ADD ================= */
  const handleAdd = () => {
    setCurrentContestant(null);
    setFormData(emptyForm);
    setIsDialogOpen(true);
  };

  /* ================= EDIT ================= */
  const handleEdit = (contestant) => {
    setCurrentContestant(contestant);
    const show = showPicture(contestant);
    const vote = votePicture(contestant);
    setFormData({
      id: contestant._id,
      code: contestant.code,
      name: contestant.name,
      gender: contestant.gender?._id || contestant.gender || "",
      showImage: show === PLACEHOLDER ? "" : show,
      voteImage: vote === PLACEHOLDER ? "" : vote,
      showFile: null,
      voteFile: null,
      showPreview: show,
      votePreview: vote,
    });
    setIsDialogOpen(true);
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    const hasShow = formData.showFile || formData.showImage;
    const hasVote = formData.voteFile || formData.voteImage;

    if (!hasShow || !hasVote) {
      showToast("Please upload both the show image and the vote image", "error");
      return;
    }

    try {
      setLoadingAction("save");
      const payload = new FormData();
      payload.append("code", formData.code);
      payload.append("name", formData.name);
      payload.append("gender", formData.gender);

      if (formData.showFile) payload.append("showFile", formData.showFile);
      if (formData.voteFile) payload.append("voteFile", formData.voteFile);

      if (currentContestant) {
        await contestantAPI.update(currentContestant._id, payload);
        showToast("Contestant updated successfully", "success");
      } else {
        await contestantAPI.create(payload);
        showToast("Contestant created successfully", "success");
      }

      setIsDialogOpen(false);
      fetchContestants();
    } catch (err) {
      showToast(
        err?.message || "Save failed",
        "error"
      );
    } finally {
      setLoadingAction(null);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async () => {
    try {
      setLoadingAction("delete");
      await contestantAPI.delete(deleteTarget._id);
      showToast("Contestant deleted successfully", "success");
      setIsDeleteDialogOpen(false);
      fetchContestants();
    } catch (err) {
      showToast(err?.message || "Delete failed", "error");
    } finally {
      setLoadingAction(null);
    }
  };

  /* ================= IMAGE UPLOAD ================= */
  const handleImageUpload = (kind) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      [`${kind}File`]: file,
      [`${kind}Preview`]: preview,
    }));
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl text-emerald-500 font-bold">
            Contestants Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage contestants, show photos, and transparent voting photos
          </p>
        </div>
        {loadingAction === "save" ? (
          <HashLoader color="#26c017" size={20} speedMultiplier={3} />
        ) : (
          <Button
            onClick={handleAdd}
            className="bg-emerald-400 hover:bg-cyan-500/90 cursor-pointer text-primary-foreground"
            disabled={loadingAction === "delete"}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Contestant
          </Button>
        )}
      </div>

      {/* Table */}
      <Card>
        <CardContent>
          {loading && loadingAction !== "save" ? (
            <div className="flex justify-center items-center py-4">
              <HashLoader color="#26c017" speedMultiplier={3} />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="text-cyan-600 font-extrabold text-lg">
                  <TableHead>No.</TableHead>
                  <TableHead>Show / Vote Photos</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Contestant No.</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contestants.map((c, i) => (
                  <TableRow key={c._id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <img
                          src={showPicture(c)}
                          title="Show image"
                          className="w-10 h-12 rounded-lg object-cover object-top bg-gray-100"
                        />
                        <img
                          src={votePicture(c)}
                          title="Vote image"
                          className="w-10 h-12 rounded-lg object-contain bg-gray-100"
                        />
                      </div>
                    </TableCell>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.code}</TableCell>
                    <TableCell>{c.gender?.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(c)}
                          className="text-amber-600 hover:bg-amber-200 cursor-pointer"
                          disabled={
                            loadingAction === "save" ||
                            loadingAction === "delete"
                          }
                        >
                          {loadingAction === "save" &&
                          currentContestant?._id === c._id ? (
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
                          className="text-red-700 hover:bg-red-200 cursor-pointer"
                          onClick={() => {
                            setDeleteTarget(c);
                            setIsDeleteDialogOpen(true);
                          }}
                          disabled={
                            loadingAction === "save" ||
                            loadingAction === "delete"
                          }
                        >
                          {loadingAction === "delete" &&
                          deleteTarget?._id === c._id ? (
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
          )}
        </CardContent>
      </Card>

      {/* CREATE / EDIT */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {currentContestant ? "Edit Contestant" : "Add New Contestant"}
            </DialogTitle>
            <DialogDescription>
              {currentContestant
                ? "Update the contestant information or replace either photo"
                : "Enter the new contestant details and upload both photos"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-3">Contestant No.</Label>
                <Input
                  className="border border-gray-600"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value })
                  }
                />
              </div>
              <div>
                <Label className="mb-3">Name</Label>
                <Input
                  className="border border-gray-600"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <Label className="mb-3">Gender</Label>
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData({ ...formData, gender: e.target.value })
                }
                className="w-full pl-5 pr-4 py-2 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 appearance-none bg-white"
              >
                <option value="">Select Gender</option>
                {gender.map((gen) => (
                  <option key={gen._id} value={gen._id}>
                    {gen.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Show Image</Label>
                <p className="text-xs text-muted-foreground">
                  With background — used on show, gallery and display screens.
                </p>
                <Input
                  type="file"
                  className="border border-gray-600"
                  accept="image/*"
                  onChange={handleImageUpload("show")}
                />
                <div className="h-32 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                  {formData.showPreview ? (
                    <img
                      src={formData.showPreview}
                      alt="Show preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      No show image
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Vote Image</Label>
                <p className="text-xs text-muted-foreground">
                  Transparent / no background — used on the voting cards.
                </p>
                <Input
                  type="file"
                  className="border border-gray-600"
                  accept="image/*"
                  onChange={handleImageUpload("vote")}
                />
                <div className="h-32 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                  {formData.votePreview ? (
                    <img
                      src={formData.votePreview}
                      alt="Vote preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      No vote image
                    </span>
                  )}
                </div>
              </div>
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
                  {currentContestant ? "Update" : "Create"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-white rounded-2xl shadow-lg max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteTarget?.name}"?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            {loadingAction === "delete" ? (
              <div className="flex items-center justify-center w-full">
                <HashLoader color="#26c017" size={20} speedMultiplier={3} />
              </div>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteDialogOpen(false)}
                  disabled={loadingAction === "delete"}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-red-500 hover:bg-red-600 text-white"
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
