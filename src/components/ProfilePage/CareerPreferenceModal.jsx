/* eslint-disable no-unused-vars */
import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";

const CareerPreferenceModal = ({
  modals,
  closeModal,
  modalVariants,
  preferenceForm,
  setPreferenceForm,
  handlePreferenceSave,
}) => {
  useEffect(() => {
    if (modals.preference) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [modals.preference]);

  if (!modals.preference) return null;

  const toggleType = (type) => {
    setPreferenceForm((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const removeLocation = (loc) => {
    setPreferenceForm((prev) => ({
      ...prev,
      locations: prev.locations.filter((l) => l !== loc),
    }));
  };

  const addLocation = (loc) => {
    if (!loc) return;

    if (!preferenceForm.locations.includes(loc)) {
      setPreferenceForm((prev) => ({
        ...prev,
        locations: [...prev.locations, loc],
      }));
    }
  };

  return ReactDOM.createPortal(
    <motion.div
      className="fixed inset-0 z-200 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="portal-card relative w-full max-w-2xl rounded-2xl border border-line/65 bg-raised p-8 shadow-lg shadow-black/12"
      >
        <button
          type="button"
          onClick={() => closeModal("preference")}
          className="absolute right-5 top-5 rounded-xl p-2 text-muted transition hover:bg-raised/65 hover:text-fg"
        >
          <X size={22} />
        </button>

        <h2 className="mb-2 text-2xl font-bold text-fg">
          Career Preferences
        </h2>
        <p className="mb-8 text-sm leading-relaxed text-muted">
          Tell us what kind of roles you are looking for so we can recommend
          opportunities that suit you best.
        </p>

        <div className="space-y-8 text-secondary">
          <div>
            <p className="mb-3 font-medium text-fg">Looking for</p>
            <div className="flex flex-wrap gap-3">
              {["Internships", "Jobs"].map((type) => {
                const active = preferenceForm.types.includes(type);

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition ${
                      active
                        ? "border-brand-500 bg-brand-600 text-white"
                        : "border-line/65 bg-raised/65 text-secondary hover:bg-fg/10"
                    }`}
                  >
                    {type}
                    {active && <CheckCircle2 size={15} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-3 font-medium text-fg">Availability to work</p>
            <div className="flex flex-wrap gap-3">
              {[
                "15 Days or less",
                "1 Month",
                "2 Months",
                "3 Months",
                "More than 3 Months",
              ].map((opt) => {
                const active = preferenceForm.availability === opt;

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setPreferenceForm((prev) => ({
                        ...prev,
                        availability: opt,
                      }))
                    }
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      active
                        ? "border-brand-500 bg-brand-600 text-white"
                        : "border-line/65 bg-raised/65 text-secondary hover:bg-fg/10"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-3 font-medium text-fg">
              Preferred work location(s)
            </p>

            <div className="portal-card mb-4 flex min-h-14 flex-wrap gap-3 rounded-2xl border border-line/65 bg-raised/65 p-4">
              {preferenceForm.locations.length > 0 ? (
                preferenceForm.locations.map((loc) => (
                  <span
                    key={loc}
                    className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-4 py-2 text-sm text-accent"
                  >
                    {loc}
                    <button type="button" onClick={() => removeLocation(loc)}>
                      <X size={14} />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted">
                  No preferred locations selected
                </span>
              )}
            </div>

            <div className="relative">
              <select
                className="w-full rounded-xl border border-line/65 bg-raised/65 p-3 text-secondary outline-none focus:border-brand-500"
                defaultValue=""
                onChange={(e) => {
                  addLocation(e.target.value);
                  e.target.value = "";
                }}
              >
                <option value="" disabled>
                  Select from the list
                </option>
                <option>Bengaluru</option>
                <option>Chennai</option>
                <option>Delhi / NCR</option>
                <option>Hyderabad</option>
                <option>Mumbai</option>
                <option>Pune</option>
                <option>Remote</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-end gap-4 border-t border-line/65 pt-6">
          <button
            type="button"
            className="px-5 py-2.5 text-sm font-medium text-muted transition hover:text-fg"
            onClick={() => closeModal("preference")}
          >
            Cancel
          </button>

          <button
            type="button"
            className="rounded-2xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-brand-500"
            onClick={handlePreferenceSave}
          >
            Save
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
};

export default CareerPreferenceModal;