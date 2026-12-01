/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

const LocationFilterPopup = ({
  locations = [],
  selected = [],
  setSelected,
  closePopup,
}) => {
  const [search, setSearch] = useState("");

  const safeLocations = Array.isArray(locations) ? locations : [];
  const safeSelected = Array.isArray(selected) ? selected : [];

  const filteredLocations = useMemo(() => {
    return safeLocations.filter((loc) =>
      String(loc?.name || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [safeLocations, search]);

  const toggleLocation = (name) => {
    if (safeSelected.includes(name)) {
      setSelected(safeSelected.filter((item) => item !== name));
    } else {
      setSelected([...safeSelected, name]);
    }
  };

  const clearPopupItems = () => {
    const popupLocationNames = safeLocations.map((loc) => loc.name);

    const remainingSelected = safeSelected.filter(
      (item) => !popupLocationNames.includes(item)
    );

    setSelected(remainingSelected);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={closePopup}
    >
      <motion.div
        initial={{ x: -400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -400, opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute left-6 top-20 w-105 max-w-[92vw] rounded-2xl border border-slate-700 bg-panel p-5 text-fg shadow-lg shadow-black/12"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">More Locations</h2>
            <p className="text-xs text-muted">
              {safeLocations.length} Locations
            </p>
          </div>

          <button
            onClick={closePopup}
            className="text-muted transition hover:text-fg"
          >
            <X size={18} />
          </button>
        </div>

        <input
          type="text"
          placeholder="Search Location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3 w-full rounded-lg border border-slate-600 bg-panel p-2 text-sm text-fg outline-none focus:border-brand-500"
        />

        {safeSelected.length > 0 && (
          <p className="mb-2 text-xs text-accent">
            {safeSelected.length} Selected
          </p>
        )}

        <div className="max-h-72 space-y-2 overflow-y-auto pr-2">
          {filteredLocations.length === 0 ? (
            <p className="text-sm text-muted">No more locations found</p>
          ) : (
            filteredLocations.map((loc) => (
              <label
                key={loc.name}
                className="flex cursor-pointer items-center justify-between rounded-md p-2 text-sm text-fg hover:bg-raised"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={safeSelected.includes(loc.name)}
                    onChange={() => toggleLocation(loc.name)}
                    className="accent-brand-500"
                  />
                  <span>{loc.name}</span>
                </div>

                <span className="text-xs text-muted">
                  ({loc.count || 0})
                </span>
              </label>
            ))
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={clearPopupItems}
            className="text-xs text-red-400 hover:text-danger"
          >
            Clear Popup Items
          </button>

          <button
            onClick={closePopup}
            className="rounded bg-brand-600 px-4 py-1.5 text-sm text-white hover:bg-brand-700"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default LocationFilterPopup;