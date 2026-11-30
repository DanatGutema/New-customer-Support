import { useMemo, useState } from "react";
import {
  Building2,
  GitBranch,
  Layers3,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Pencil,
  Power,
  RotateCcw,
  Save,
  X,
} from "lucide-react";
import { isStructureActive } from "./StructureTableUtils";
import { Toolbar } from "./StructureTableKit";

// ─── Shared inline-name input ─────────────────────────────────────────────────
function NameInput({ value, onChange, onSave, onCancel, placeholder = "Enter name" }) {
  return (
    <div className="flex items-center gap-2">
      <input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onSave(); if (e.key === "Escape") onCancel(); }}
        placeholder={placeholder}
        className="h-8 w-48 rounded-lg border border-blue-300 bg-white px-2.5 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-blue-100"
      />
      <button type="button" onClick={onSave} title="Save"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700">
        <Save className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={onCancel} title="Cancel"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
function DepartmentHierarchyView({
  departments = [],
  divisions = [],
  sections = [],
  onUpdateDepartment,
  onDeactivateDepartment,
  onReactivateDepartment,
  onUpdateDivision,
  onDeactivateDivision,
  onReactivateDivision,
  onUpdateSection,
  onDeactivateSection,
  onReactivateSection,
}) {
  const [expandedDepartments, setExpandedDepartments] = useState(new Set());
  const [expandedDivisions,   setExpandedDivisions]   = useState(new Set());

  // ── Edit state: one active edit at a time ────────────────────────────────
  // type: "department" | "division" | "section"
  const [editState, setEditState] = useState(null);
  // editState = { type, id, name, extra } where extra = { departmentId? } or { divisionId? }

  function startEdit(type, item, extra = {}) {
    setEditState({ type, id: item.id, name: item.name || "", extra });
  }
  function cancelEdit() { setEditState(null); }

  async function saveEdit() {
    if (!editState || !editState.name.trim()) return;
    const { type, id, name, extra } = editState;
    try {
      if (type === "department") await onUpdateDepartment(id, { name });
      if (type === "division")   await onUpdateDivision(id,   { name, ...extra });
      if (type === "section")    await onUpdateSection(id,    { name });
    } catch (err) {
      console.error("Failed to save edit:", err);
    }
    setEditState(null);
  }

  const isEditing = (type, id) => editState?.type === type && editState?.id === id;

  // ── Hierarchy maps ───────────────────────────────────────────────────────
  const divisionsByDept = useMemo(() => {
    const map = {};
    divisions.forEach((d) => {
      if (!map[d.departmentId]) map[d.departmentId] = [];
      map[d.departmentId].push(d);
    });
    return map;
  }, [divisions]);

  const sectionsByDiv = useMemo(() => {
    const map = {};
    sections.forEach((s) => {
      if (!map[s.divisionId]) map[s.divisionId] = [];
      map[s.divisionId].push(s);
    });
    return map;
  }, [sections]);

  const toggleDepartment = (id) => {
    setExpandedDepartments((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleDivision = (id) => {
    setExpandedDivisions((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // ── Section row ──────────────────────────────────────────────────────────
  function renderSection(section) {
    const isActive  = section.isActive !== false && section.status !== "INACTIVE";
    const editing   = isEditing("section", section.id);

    return (
      <div key={section.id} className="px-5 py-3 bg-white hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center justify-between gap-4">

          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Layers3 className="h-4 w-4" />
            </div>
            {editing ? (
              <NameInput
                value={editState.name}
                onChange={(v) => setEditState((s) => ({ ...s, name: v }))}
                onSave={saveEdit}
                onCancel={cancelEdit}
                placeholder="Section name"
              />
            ) : (
              <p className="text-sm font-semibold text-slate-900 truncate">{section.name}</p>
            )}
          </div>

          {!editing && (
            <div className="flex items-center gap-2 shrink-0">
              {isActive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                  <XCircle className="h-3.5 w-3.5" /> Inactive
                </span>
              )}
              {onUpdateSection && (
                <button type="button" onClick={() => startEdit("section", section)}
                  title="Edit section"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 transition">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {isActive && onDeactivateSection && (
                <button type="button" onClick={() => onDeactivateSection(section.id)}
                  title="Deactivate section"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition">
                  <Power className="h-3.5 w-3.5" />
                </button>
              )}
              {!isActive && onReactivateSection && (
                <button type="button" onClick={() => onReactivateSection(section.id)}
                  title="Reactivate section"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600 transition">
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    );
  }

  // ── Division row ─────────────────────────────────────────────────────────
  function renderDivision(division) {
    const isActive  = division.isActive !== false && division.status !== "INACTIVE";
    const editing   = isEditing("division", division.id);
    const childSections = sectionsByDiv[division.id] || [];

    return (
      <div key={division.id}>
        <div className="px-5 py-3 bg-white hover:bg-slate-50/40 transition-colors">
          <div className="flex items-center justify-between gap-4">

            <div className="flex items-center gap-3 min-w-0">
              <button type="button" onClick={() => toggleDivision(division.id)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 transition-colors">
                {expandedDivisions.has(division.id)
                  ? <ChevronDown className="h-5 w-5 text-slate-600" />
                  : <ChevronRight className="h-5 w-5 text-slate-600" />}
              </button>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <GitBranch className="h-4 w-4" />
              </div>
              {editing ? (
                <NameInput
                  value={editState.name}
                  onChange={(v) => setEditState((s) => ({ ...s, name: v }))}
                  onSave={saveEdit}
                  onCancel={cancelEdit}
                  placeholder="Division name"
                />
              ) : (
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{division.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{childSections.length} section{childSections.length !== 1 ? "s" : ""}</p>
                </div>
              )}
            </div>

            {!editing && (
              <div className="flex items-center gap-2 shrink-0">
                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                    <XCircle className="h-3.5 w-3.5" /> Inactive
                  </span>
                )}
                {onUpdateDivision && (
                  <button type="button"
                    onClick={() => startEdit("division", division, { departmentId: division.departmentId })}
                    title="Edit division"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 transition">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                {isActive && onDeactivateDivision && (
                  <button type="button" onClick={() => onDeactivateDivision(division.id)}
                    title="Deactivate division"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition">
                    <Power className="h-3.5 w-3.5" />
                  </button>
                )}
                {!isActive && onReactivateDivision && (
                  <button type="button" onClick={() => onReactivateDivision(division.id)}
                    title="Reactivate division"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600 transition">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

          </div>
        </div>

        {expandedDivisions.has(division.id) && childSections.length > 0 && (
          <div className="pl-8 border-l border-slate-200">
            {childSections.map((s) => renderSection(s))}
          </div>
        )}
      </div>
    );
  }

  // ── Department row ───────────────────────────────────────────────────────
  function renderDepartment(department) {
    const isActive  = department.isActive !== false && department.status !== "INACTIVE";
    const editing   = isEditing("department", department.id);
    const childDivisions = divisionsByDept[department.id] || [];

    return (
      <div key={department.id}>
        <div className="px-5 py-4 bg-slate-50/40 hover:bg-slate-50/60 transition-colors">
          <div className="flex items-center justify-between gap-4">

            <div className="flex items-center gap-3 min-w-0">
              <button type="button" onClick={() => toggleDepartment(department.id)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 transition-colors">
                {expandedDepartments.has(department.id)
                  ? <ChevronDown className="h-5 w-5 text-slate-600" />
                  : <ChevronRight className="h-5 w-5 text-slate-600" />}
              </button>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-4 w-4" />
              </div>
              {editing ? (
                <NameInput
                  value={editState.name}
                  onChange={(v) => setEditState((s) => ({ ...s, name: v }))}
                  onSave={saveEdit}
                  onCancel={cancelEdit}
                  placeholder="Department name"
                />
              ) : (
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{department.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{childDivisions.length} division{childDivisions.length !== 1 ? "s" : ""}</p>
                </div>
              )}
            </div>

            {!editing && (
              <div className="flex items-center gap-2 shrink-0">
                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                    <XCircle className="h-3.5 w-3.5" /> Inactive
                  </span>
                )}
                {onUpdateDepartment && (
                  <button type="button" onClick={() => startEdit("department", department)}
                    title="Edit department"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 transition">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
                {isActive && onDeactivateDepartment && (
                  <button type="button" onClick={() => onDeactivateDepartment(department.id)}
                    title="Deactivate department"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition">
                    <Power className="h-3.5 w-3.5" />
                  </button>
                )}
                {!isActive && onReactivateDepartment && (
                  <button type="button" onClick={() => onReactivateDepartment(department.id)}
                    title="Reactivate department"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600 transition">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

          </div>
        </div>

        {expandedDepartments.has(department.id) && childDivisions.length > 0 && (
          <div className="pl-12 border-l border-slate-200">
            {childDivisions.map((d) => renderDivision(d))}
          </div>
        )}
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <Toolbar
        total={departments.length}
        filtered={departments.length}
        status="ALL"
        onStatusChange={() => {}}
        onClear={() => {}}
        hasExtraFilters={false}
        noun="department"
      />

      <div className="divide-y divide-slate-100">
        {departments.length === 0 ? (
          <div className="flex items-center justify-center min-h-[300px] text-slate-400">
            <div className="text-center">
              <Building2 className="w-12 h-12 mx-auto text-slate-300" />
              <p className="mt-3 text-slate-500">No departments found</p>
            </div>
          </div>
        ) : (
          departments.map((dept) => renderDepartment(dept))
        )}
      </div>
    </div>
  );
}

export default DepartmentHierarchyView;
