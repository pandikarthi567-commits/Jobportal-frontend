import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../utils/apiPaths";
import RoleCategoryFilterPopup from "./RoleCategoryFilterPopup";

// BASE_URL from apiPaths.js

const getRoleName = (role) =>
  String(role?.name || role?.roleCategory || role?._id || "").trim();

const RoleCategoryFilter = ({ selected = [], setSelected }) => {
  const [roleCategories, setRoleCategories] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  const safeSelected = Array.isArray(selected) ? selected : [];

  useEffect(() => {
    const fetchRoleCategories = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${BASE_URL}/api/jobs/role-category-count`);
        if (!res.ok) {
          throw new Error("Failed to fetch role categories");
        }

        const data = await res.json();

        const validRoles = Array.isArray(data)
          ? data.filter((item) => getRoleName(item) && Number(item.count) > 0)
          : [];

        setRoleCategories(validRoles);
      } catch (error) {
        console.error("Failed to fetch role categories:", error);
        setRoleCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRoleCategories();
  }, []);

  const firstFour = useMemo(() => roleCategories.slice(0, 4), [roleCategories]);
  const remainingRoles = useMemo(() => roleCategories.slice(4), [roleCategories]);

  const toggleOption = (roleName) => {
    if (!roleName) return;

    if (safeSelected.includes(roleName)) {
      setSelected(safeSelected.filter((item) => item !== roleName));
    } else {
      setSelected([...safeSelected, roleName]);
    }
  };

  return (
    <>
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold text-white">Role Category</h3>

        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : firstFour.length === 0 ? (
          <p className="text-sm text-slate-500">No role categories found</p>
        ) : (
          <div className="space-y-2">
            {firstFour.map((role, index) => {
              const roleName = getRoleName(role);

              return (
                <label
                  key={role._id || roleName || index}
                  className="flex cursor-pointer items-center justify-between text-sm text-slate-300"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={safeSelected.includes(roleName)}
                      onChange={() => toggleOption(roleName)}
                      className="accent-coral-500"
                    />
                    <span>{roleName}</span>
                  </div>

                  <span className="text-slate-400">({role.count || 0})</span>
                </label>
              );
            })}
          </div>
        )}

        {safeSelected.length > 0 && (
          <p className="mt-2 text-xs text-coral-400">
            {safeSelected.length} selected
          </p>
        )}

        {remainingRoles.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPopup(true)}
            className="mt-3 text-sm font-medium text-coral-400 hover:text-coral-300"
          >
            View More
          </button>
        )}
      </div>

      {showPopup && (
        <RoleCategoryFilterPopup
          selected={safeSelected}
          setSelected={setSelected}
          closePopup={() => setShowPopup(false)}
          roleCategories={remainingRoles}
        />
      )}
    </>
  );
};

export default RoleCategoryFilter;
