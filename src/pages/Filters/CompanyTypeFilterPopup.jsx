/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { motion } from "framer-motion";

const CompanyTypeFilterPopup = ({
  selected = [],
  setSelected,
  closePopup,
  companyTypes = [],
}) => {
  const [search, setSearch] = useState("");

  const safeSelected = Array.isArray(selected) ? selected : [];
  const safeCompanyTypes = Array.isArray(companyTypes) ? companyTypes : [];

  const toggleOption = (typeName) => {
    if (safeSelected.includes(typeName)) {
      setSelected(safeSelected.filter((item) => item !== typeName));
    } else {
      setSelected([...safeSelected, typeName]);
    }
  };

  const clearPopupItems = () => {
    const popupTypeNames = safeCompanyTypes.map((item) => item.name);

    const remainingSelected = safeSelected.filter(
      (item) => !popupTypeNames.includes(item)
    );

    setSelected(remainingSelected);
  };

  const filteredTypes = useMemo(() => {
    return safeCompanyTypes.filter((type) =>
      String(type?.name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [safeCompanyTypes, search]);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60" onClick={closePopup} />

      <motion.div
        initial={{ x: -320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -320, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="relative h-full w-90 max-w-[90vw] border-r border-slate-700 bg-dark-3 p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              More Company Types
            </h2>
            <p className="text-xs text-slate-400">
              {safeCompanyTypes.length} Company Types
            </p>
          </div>

          <button onClick={closePopup}>
            <X className="text-slate-400 hover:text-white" size={20} />
          </button>
        </div>

        <input
          type="text"
          placeholder="Search Company Type"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4 w-full rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-coral-500"
        />

        {safeSelected.length > 0 && (
          <p className="mb-3 text-xs text-coral-400">
            {safeSelected.length} Selected
          </p>
        )}

        <div className="max-h-[68vh] space-y-2 overflow-y-auto pr-2">
          {filteredTypes.length === 0 ? (
            <p className="text-sm text-slate-400">No more company types found</p>
          ) : (
            filteredTypes.map((type) => (
              <label
                key={type.name}
                className="flex cursor-pointer items-center justify-between rounded-md p-2 text-sm text-white hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={safeSelected.includes(type.name)}
                    onChange={() => toggleOption(type.name)}
                    className="accent-coral-500"
                  />
                  <span>{type.name}</span>
                </div>

                <span className="text-slate-400">({type.count || 0})</span>
              </label>
            ))
          )}
        </div>

        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
          <button
            onClick={clearPopupItems}
            className="text-sm text-red-400 hover:text-red-300"
          >
            Clear Popup Items
          </button>

          <button
            onClick={closePopup}
            className="rounded-md bg-coral-600 px-4 py-1.5 text-sm text-white hover:bg-coral-700"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default CompanyTypeFilterPopup;