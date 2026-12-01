import React, { useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../utils/apiPaths";
import CompanyTypeFilterPopup from "./CompanyTypeFilterPopup";

// BASE_URL from apiPaths.js

const CompanyTypeFilter = ({ selected = [], setSelected }) => {
  const [companyTypes, setCompanyTypes] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(true);

  const safeSelected = Array.isArray(selected) ? selected : [];

  useEffect(() => {
    const fetchCompanyTypes = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${BASE_URL}/api/jobs/company-type-count`);
        if (!res.ok) {
          throw new Error("Failed to fetch company types");
        }

        const data = await res.json();

        // only posted-job company types
        const validCompanyTypes = Array.isArray(data)
          ? data.filter((item) => item?.name && Number(item.count) > 0)
          : [];

        setCompanyTypes(validCompanyTypes);
      } catch (error) {
        console.error("Failed to fetch company types:", error);
        setCompanyTypes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyTypes();
  }, []);

  const firstFour = useMemo(() => companyTypes.slice(0, 4), [companyTypes]);
  const remainingCompanyTypes = useMemo(
    () => companyTypes.slice(4),
    [companyTypes]
  );

  const toggleOption = (typeName) => {
    if (safeSelected.includes(typeName)) {
      setSelected(safeSelected.filter((item) => item !== typeName));
    } else {
      setSelected([...safeSelected, typeName]);
    }
  };

  return (
    <>
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold text-fg">Company Type</h3>

        {loading ? (
          <p className="text-sm text-muted">Loading...</p>
        ) : firstFour.length === 0 ? (
          <p className="text-sm text-muted">No company types found</p>
        ) : (
          <div className="space-y-2">
            {firstFour.map((type) => (
              <label
                key={type.name}
                className="flex cursor-pointer items-center justify-between text-sm text-secondary"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={safeSelected.includes(type.name)}
                    onChange={() => toggleOption(type.name)}
                    className="accent-brand-500"
                  />
                  <span>{type.name}</span>
                </div>

                <span className="text-muted">({type.count || 0})</span>
              </label>
            ))}
          </div>
        )}

        {safeSelected.length > 0 && (
          <p className="mt-2 text-xs text-accent">
            {safeSelected.length} selected
          </p>
        )}

        {remainingCompanyTypes.length > 0 && (
          <button
            type="button"
            onClick={() => setShowPopup(true)}
            className="mt-3 text-sm font-medium text-accent hover:text-accent"
          >
            View More
          </button>
        )}
      </div>

      {showPopup && (
        <CompanyTypeFilterPopup
          selected={safeSelected}
          setSelected={setSelected}
          closePopup={() => setShowPopup(false)}
          companyTypes={remainingCompanyTypes}
        />
      )}
    </>
  );
};

export default CompanyTypeFilter;
