/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { motion } from "framer-motion";

const DepartmentFilterPopup = ({
  selected = [],
  setSelected,
  closePopup,
  departments = [],
}) => {
  const [search, setSearch] = useState("");

  const safeSelected = Array.isArray(selected) ? selected : [];
  const safeDepartments = Array.isArray(departments) ? departments : [];

  const filteredDepartments = useMemo(() => {
    return safeDepartments.filter((dep) =>
      String(dep?.name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [safeDepartments, search]);

  const toggleDepartment = (depName) => {
    if (safeSelected.includes(depName)) {
      setSelected(safeSelected.filter((d) => d !== depName));
    } else {
      setSelected([...safeSelected, depName]);
    }
  };

  const handleClearAll = () => {
    const popupDepartmentNames = safeDepartments.map((dep) => dep.name);

    const remainingSelected = safeSelected.filter(
      (item) => !popupDepartmentNames.includes(item)
    );

    setSelected(remainingSelected);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={closePopup}
    >
      <motion.div
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute left-6 top-20 w-105 max-w-[92vw] rounded-2xl border border-slate-700 bg-panel p-4 text-fg shadow-lg shadow-black/12"
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">More Departments</h2>
            <p className="text-xs text-muted">
              {safeDepartments.length} Departments
            </p>
          </div>

          <button
            onClick={closePopup}
            className="text-muted transition hover:text-fg"
          >
            <X size={20} />
          </button>
        </div>

        <input
          type="text"
          placeholder="Search Department"
          className="mb-3 w-full rounded-lg border border-slate-600 bg-panel p-2 text-sm text-fg outline-none focus:border-brand-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {safeSelected.length > 0 && (
          <p className="mb-2 text-xs text-accent">
            {safeSelected.length} Selected
          </p>
        )}

        <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto text-sm">
          {filteredDepartments.length === 0 ? (
            <p className="text-muted">No more departments found</p>
          ) : (
            filteredDepartments.map((dep) => (
              <label
                key={dep.name}
                className="flex cursor-pointer items-center justify-between rounded p-2 hover:bg-raised"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={safeSelected.includes(dep.name)}
                    onChange={() => toggleDepartment(dep.name)}
                    className="accent-brand-500"
                  />
                  <span>{dep.name}</span>
                </div>

                <span className="text-xs text-muted">({dep.count || 0})</span>
              </label>
            ))
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={handleClearAll}
            className="text-xs text-red-400 hover:text-danger"
          >
            Clear Popup Items
          </button>

          <button
            onClick={closePopup}
            className="rounded bg-brand-600 px-6 py-1.5 text-sm text-white hover:bg-brand-700"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default DepartmentFilterPopup;