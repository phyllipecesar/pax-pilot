"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { store } from "@/lib/store";
import { Skill, SkillProficiency } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Plus, Pencil, Trash2, Circle, BookOpen } from "lucide-react";

// ─── helpers ────────────────────────────────────────────────────────────────

function proficiencyColor(p: SkillProficiency): string {
  if (p <= 2) return "text-destructive";
  if (p === 3) return "text-warning";
  return "text-success";
}

function proficiencyBg(p: SkillProficiency): string {
  if (p <= 2) return "bg-destructive/10 border-destructive/30";
  if (p === 3) return "bg-warning/10 border-warning/30";
  return "bg-success/10 border-success/30";
}

function proficiencyLabel(p: SkillProficiency): string {
  switch (p) {
    case 1: return "Beginner";
    case 2: return "Basic";
    case 3: return "Intermediate";
    case 4: return "Advanced";
    case 5: return "Expert";
  }
}

function ProficiencyDots({ value }: { value: SkillProficiency }) {
  const color = proficiencyColor(value);
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`inline-block size-2.5 rounded-full border ${
            i < value
              ? `${color} bg-current border-current`
              : "border-border/60 bg-transparent"
          }`}
        />
      ))}
      <span className={`text-xs ml-1 font-medium ${color}`}>
        {proficiencyLabel(value)}
      </span>
    </div>
  );
}

// ─── skill card ──────────────────────────────────────────────────────────────

interface SkillCardProps {
  skill: Skill;
  onEdit: (skill: Skill) => void;
  onDelete: (id: string) => void;
}

function SkillCard({ skill, onEdit, onDelete }: SkillCardProps) {
  return (
    <Card
      className={`group relative border transition-all hover:shadow-md ${proficiencyBg(skill.proficiency)}`}
    >
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0">
            <BookOpen className={`size-4 mt-0.5 shrink-0 ${proficiencyColor(skill.proficiency)}`} />
            <span className="font-semibold text-sm text-foreground leading-tight">
              {skill.name}
            </span>
          </div>
          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <Button
              variant="ghost"
              size="icon-xs"
              title="Edit skill"
              onClick={() => onEdit(skill)}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              title="Delete skill"
              onClick={() => onDelete(skill.id)}
            >
              <Trash2 className="text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-2">
        <Badge variant="outline" className="text-[11px]">
          {skill.category}
        </Badge>
        <ProficiencyDots value={skill.proficiency} />
        {skill.notes && (
          <p className="text-xs text-muted-foreground line-clamp-3 pt-1">
            {skill.notes}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ─── skill form ──────────────────────────────────────────────────────────────

interface SkillFormData {
  name: string;
  category: string;
  proficiency: string;
  notes: string;
}

const emptyForm = (): SkillFormData => ({
  name: "",
  category: "",
  proficiency: "3",
  notes: "",
});

interface SkillFormDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  form: SkillFormData;
  setForm: (f: SkillFormData) => void;
  onSubmit: () => void;
  mode: "add" | "edit";
}

function SkillFormDialog({
  open,
  onOpenChange,
  form,
  setForm,
  onSubmit,
  mode,
}: SkillFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === "add" ? "Add Skill" : "Edit Skill"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 mt-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Name *
            </label>
            <Input
              placeholder="e.g. TypeScript"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Category *
            </label>
            <Input
              placeholder="e.g. Frontend, Leadership, Data"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Proficiency
            </label>
            <Select
              value={form.proficiency}
              onValueChange={(v) => setForm({ ...form, proficiency: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 — Beginner</SelectItem>
                <SelectItem value="2">2 — Basic</SelectItem>
                <SelectItem value="3">3 — Intermediate</SelectItem>
                <SelectItem value="4">4 — Advanced</SelectItem>
                <SelectItem value="5">5 — Expert</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Notes
            </label>
            <Textarea
              placeholder="Context, goals, resources…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
            />
          </div>
          <Separator />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={onSubmit} disabled={!form.name.trim() || !form.category.trim()}>
              {mode === "add" ? "Add Skill" : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── page ────────────────────────────────────────────────────────────────────

const ALL_CATEGORY = "__all__";

export default function SkillsPage() {
  const { data, setData } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<SkillFormData>(emptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);

  const skills = data.skills ?? [];

  const categories = useMemo(() => {
    const cats = Array.from(new Set(skills.map((s) => s.category))).sort();
    return cats;
  }, [skills]);

  const filtered = useMemo(() => {
    if (activeCategory === ALL_CATEGORY) return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [skills, activeCategory]);

  function handleAdd() {
    if (!form.name.trim() || !form.category.trim()) return;
    setData((prev) =>
      store.createSkill(prev, {
        name: form.name.trim(),
        category: form.category.trim(),
        proficiency: Number(form.proficiency) as SkillProficiency,
        notes: form.notes.trim(),
      })
    );
    setForm(emptyForm());
    setAddOpen(false);
  }

  function handleEditOpen(skill: Skill) {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      proficiency: String(skill.proficiency),
      notes: skill.notes,
    });
    setEditOpen(true);
  }

  function handleEdit() {
    if (!editingId || !form.name.trim() || !form.category.trim()) return;
    setData((prev) =>
      store.updateSkill(prev, editingId, {
        name: form.name.trim(),
        category: form.category.trim(),
        proficiency: Number(form.proficiency) as SkillProficiency,
        notes: form.notes.trim(),
      })
    );
    setEditingId(null);
    setEditOpen(false);
  }

  function handleDelete(id: string) {
    setData((prev) => store.deleteSkill(prev, id));
  }

  return (
    <div className="space-y-5">
      {/* header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Skills</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {skills.length} skill{skills.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setForm(emptyForm());
            setAddOpen(true);
          }}
        >
          <Plus />
          Add Skill
        </Button>
      </div>

      {/* category filter */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(ALL_CATEGORY)}
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
              activeCategory === ALL_CATEGORY
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted text-muted-foreground border-border hover:bg-accent hover:text-foreground"
            }`}
          >
            All
            <span className="ml-1.5 opacity-60">{skills.length}</span>
          </button>
          {categories.map((cat) => {
            const count = skills.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border hover:bg-accent hover:text-foreground"
                }`}
              >
                {cat}
                <span className="ml-1.5 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Circle className="size-10 text-border mb-4" />
          <p className="text-muted-foreground text-sm">No skills yet.</p>
          <p className="text-muted-foreground/60 text-xs mt-1">
            Click &ldquo;Add Skill&rdquo; to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              onEdit={handleEditOpen}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* dialogs */}
      <SkillFormDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        form={form}
        setForm={setForm}
        onSubmit={handleAdd}
        mode="add"
      />
      <SkillFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        form={form}
        setForm={setForm}
        onSubmit={handleEdit}
        mode="edit"
      />
    </div>
  );
}
