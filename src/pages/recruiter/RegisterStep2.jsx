/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import industryOptions from "./components/industryOptions";
import {
  Building2,
  Users,
  MapPin,
  BadgeCheck,
  BriefcaseBusiness,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { BASE_URL } from "../utils/apiPaths";
const CUSTOM_INDUSTRY_VALUE = "__custom_industry__";

const RegisterStep2 = () => {
  const navigate = useNavigate();
  const basic = JSON.parse(localStorage.getItem("recruiterRegisterStep1")) || {};

  const [form, setForm] = useState({
    hiringFor: "your company",
    companyName: "",
    industry: "",
    customIndustry: "",
    employeesRange: "",
    designation: "",
    pincode: "",
    companyAddress: "",
  });

  const [state, setState] = useState({
    errors: {},
    loading: false,
    success: false,
  });

  useEffect(() => {
    if (!basic?.email || !basic?.fullName || !basic?.password) {
      navigate("/recruiter/register", { replace: true });
    }
  }, [basic, navigate]);

  const isCustomIndustry = form.industry === CUSTOM_INDUSTRY_VALUE;

  const finalIndustry = useMemo(() => {
    return isCustomIndustry ? form.customIndustry.trim() : form.industry.trim();
  }, [form.industry, form.customIndustry, isCustomIndustry]);

  const validatePincode = (pincode) => /^\d{6}$/.test(String(pincode).trim());

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      if (name === "industry" && value !== CUSTOM_INDUSTRY_VALUE) {
        updated.customIndustry = "";
      }

      return updated;
    });

    setState((prev) => {
      const nextErrors = { ...prev.errors, submit: "" };

      if (name === "companyName") {
        nextErrors.companyName = value.trim() ? "" : "Company name required";
      }

      if (name === "industry") {
        nextErrors.industry = value ? "" : "Select industry";
        if (value !== CUSTOM_INDUSTRY_VALUE) {
          nextErrors.customIndustry = "";
        }
      }

      if (name === "customIndustry") {
        nextErrors.customIndustry = value.trim() ? "" : "Enter industry name";
      }

      if (name === "employeesRange") {
        nextErrors.employeesRange = value ? "" : "Select employees range";
      }

      if (name === "designation") {
        nextErrors.designation = value.trim() ? "" : "Designation required";
      }

      if (name === "pincode") {
        nextErrors.pincode = validatePincode(value)
          ? ""
          : "Enter valid 6 digit pincode";
      }

      if (name === "companyAddress") {
        nextErrors.companyAddress = value.trim()
          ? ""
          : "Company address required";
      }

      return {
        ...prev,
        errors: nextErrors,
      };
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.companyName.trim()) {
      newErrors.companyName = "Company name required";
    }

    if (!form.industry) {
      newErrors.industry = "Select industry";
    }

    if (isCustomIndustry && !form.customIndustry.trim()) {
      newErrors.customIndustry = "Enter industry name";
    }

    if (!finalIndustry) {
      newErrors.industry = "Select or enter industry";
    }

    if (!form.employeesRange) {
      newErrors.employeesRange = "Select employees range";
    }

    if (!form.designation.trim()) {
      newErrors.designation = "Designation required";
    }

    if (!validatePincode(form.pincode)) {
      newErrors.pincode = "Enter valid 6 digit pincode";
    }

    if (!form.companyAddress.trim()) {
      newErrors.companyAddress = "Company address required";
    }

    setState((prev) => ({
      ...prev,
      errors: newErrors,
    }));

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      accountType: basic.accountType,
      fullName: basic.fullName,
      email: basic.email?.toLowerCase()?.trim(),
      password: basic.password,
      hiringFor: form.hiringFor,
      companyName: form.companyName.trim(),
      industry: finalIndustry,
      employeesRange: form.employeesRange,
      designation: form.designation.trim(),
      pincode: form.pincode.trim(),
      companyAddress: form.companyAddress.trim(),
    };

    try {
      setState((prev) => ({
        ...prev,
        loading: true,
        errors: {
          ...prev.errors,
          submit: "",
        },
      }));

      const res = await axios.post(`${BASE_URL}/api/recruiter/register`, payload);

      const recruiter = res?.data?.recruiter || {};

      localStorage.setItem("token", res?.data?.token || "");
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: recruiter._id,
          name: recruiter.name || recruiter.fullName || basic.fullName || "",
          companyName: recruiter.companyName || form.companyName.trim(),
          email: recruiter.email || basic.email || "",
          role: "recruiter",
          industry: recruiter.industry || finalIndustry,
        })
      );

      localStorage.removeItem("recruiterRegisterStep1");

      setState((prev) => ({
        ...prev,
        loading: false,
        success: true,
      }));

      setTimeout(() => {
        navigate("/recruiter/dashboard", { replace: true });
      }, 1300);
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        errors: {
          ...prev.errors,
          submit:
            error?.response?.data?.message ||
            error?.response?.data?.msg ||
            "Registration failed",
        },
      }));
    }
  };

  if (state.success) {
    return (
      <div className="portal-page relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="portal-card relative z-10 w-full max-w-md rounded-2xl border border-brand-500/20 bg-panel/75 p-8 text-center shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-400/30">
            <CheckCircle2 className="h-10 w-10 text-emerald-400" />
          </div>

          <h2 className="text-3xl font-bold text-fg">
            Recruiter Registered
          </h2>
          <p className="mt-3 text-sm leading-6 text-secondary">
            Your recruiter account has been created successfully.
          </p>

          <Loader2 className="mx-auto mt-6 h-6 w-6 animate-spin text-accent" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="portal-page relative min-h-screen overflow-hidden bg-canvas">
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="grid w-full max-w-6xl overflow-hidden rounded-2xl border border-brand-500/15 bg-raised/65 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:grid-cols-2"
        >
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-linear-to-br from-brand-500/20 via-brand-500/10 to-teal-500/10" />
            <div className="absolute -left-10 top-10 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
            <div className="absolute bottom-8 right-8 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-10">
              <div>
                <div className="mb-8 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fg/10 ring-1 ring-fg/15">
                    <BriefcaseBusiness className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-wide text-fg">
                      Recruiter Registration
                    </h1>
                    <p className="text-sm text-secondary">
                      Step 2 of 2 · Company details
                    </p>
                  </div>
                </div>

                <h2 className="max-w-md text-4xl font-bold leading-tight text-fg">
                  Complete your company profile to start hiring professionally.
                </h2>

                <p className="mt-5 max-w-lg text-base leading-7 text-secondary">
                  Add your organization details, company size, industry, and
                  business address to finish setting up your recruiter account.
                </p>
              </div>

              <div className="grid gap-4">
                <div className="portal-card rounded-2xl border border-line/65 bg-fg/10 p-4">
                  <div className="flex items-start gap-3">
                    <BadgeCheck className="mt-0.5 h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="font-semibold text-fg">
                        Trusted company identity
                      </h3>
                      <p className="mt-1 text-sm text-secondary">
                        Complete your profile for a stronger employer presence.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="portal-card rounded-2xl border border-line/65 bg-fg/10 p-4">
                  <div className="flex items-start gap-3">
                    <Users className="mt-0.5 h-5 w-5 text-accent" />
                    <div>
                      <h3 className="font-semibold text-fg">
                        Ready for candidate outreach
                      </h3>
                      <p className="mt-1 text-sm text-secondary">
                        Publish jobs and attract the right applicants faster.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center px-5 py-8 sm:px-8 md:px-10">
            <div className="w-full max-w-xl">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-fg">
                  Company Details
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Add your company information to complete registration
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-3 block text-sm font-medium text-secondary">
                    Hiring for
                  </label>

                  <div className="grid gap-4 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          hiringFor: "your company",
                        }))
                      }
                      className={`rounded-2xl border p-4 text-left transition ${
                        form.hiringFor === "your company"
                          ? "border-brand-400/50 bg-brand-500/10 shadow-lg shadow-brand-500/10"
                          : "border-line/65 bg-raised/65 hover:border-brand-400/20"
                      }`}
                    >
                      <Building2
                        className={`mb-3 h-6 w-6 ${
                          form.hiringFor === "your company"
                            ? "text-accent"
                            : "text-muted"
                        }`}
                      />
                      <h3 className="font-semibold text-fg">Your company</h3>
                      <p className="mt-1 text-sm text-muted">
                        Hiring directly for your organization
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          hiringFor: "a consultancy",
                        }))
                      }
                      className={`rounded-2xl border p-4 text-left transition ${
                        form.hiringFor === "a consultancy"
                          ? "border-brand-400/50 bg-brand-500/10 shadow-lg shadow-brand-500/10"
                          : "border-line/65 bg-raised/65 hover:border-brand-400/20"
                      }`}
                    >
                      <BriefcaseBusiness
                        className={`mb-3 h-6 w-6 ${
                          form.hiringFor === "a consultancy"
                            ? "text-accent"
                            : "text-muted"
                        }`}
                      />
                      <h3 className="font-semibold text-fg">
                        A consultancy
                      </h3>
                      <p className="mt-1 text-sm text-muted">
                        Hiring on behalf of client organizations
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary">
                    Company Name
                  </label>
                  <div className="group relative">
                    <Building2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted transition group-focus-within:text-accent" />
                    <input
                      type="text"
                      name="companyName"
                      placeholder="Enter company name"
                      value={form.companyName}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-line/65 bg-raised/65 py-3.5 pl-12 pr-4 text-fg outline-none transition placeholder:text-muted focus:border-brand-400/60 focus:bg-fg/10 focus:ring-4 focus:ring-brand-500/10"
                    />
                  </div>
                  {state.errors.companyName && (
                    <p className="mt-2 flex items-center text-sm text-rose-400">
                      <AlertCircle className="mr-1.5 h-4 w-4" />
                      {state.errors.companyName}
                    </p>
                  )}
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-secondary">
                      Industry
                    </label>
                    <select
                      name="industry"
                      value={form.industry}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-line/65 bg-panel px-4 py-3.5 text-fg outline-none transition focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/10"
                    >
                      <option value="">Select industry</option>
                      {industryOptions.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                      <option value={CUSTOM_INDUSTRY_VALUE}>
                        Other / Enter manually
                      </option>
                    </select>
                    {state.errors.industry && (
                      <p className="mt-2 flex items-center text-sm text-rose-400">
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {state.errors.industry}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-secondary">
                      Number of Employees
                    </label>
                    <select
                      name="employeesRange"
                      value={form.employeesRange}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-line/65 bg-panel px-4 py-3.5 text-fg outline-none transition focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/10"
                    >
                      <option value="">Select range</option>
                      <option value="1-10">1-10</option>
                      <option value="11-50">11-50</option>
                      <option value="51-200">51-200</option>
                      <option value="201-500">201-500</option>
                      <option value="501-1000">501-1000</option>
                      <option value="1000+">1000+</option>
                    </select>
                    {state.errors.employeesRange && (
                      <p className="mt-2 flex items-center text-sm text-rose-400">
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {state.errors.employeesRange}
                      </p>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {isCustomIndustry && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      <label className="mb-2 block text-sm font-medium text-secondary">
                        Enter Industry
                      </label>
                      <div className="group relative">
                        <Building2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted transition group-focus-within:text-accent" />
                        <input
                          type="text"
                          name="customIndustry"
                          placeholder="Enter recruiter industry"
                          value={form.customIndustry}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-line/65 bg-raised/65 py-3.5 pl-12 pr-4 text-fg outline-none transition placeholder:text-muted focus:border-brand-400/60 focus:bg-fg/10 focus:ring-4 focus:ring-brand-500/10"
                        />
                      </div>
                      {state.errors.customIndustry && (
                        <p className="mt-2 flex items-center text-sm text-rose-400">
                          <AlertCircle className="mr-1.5 h-4 w-4" />
                          {state.errors.customIndustry}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-secondary">
                      Your Designation
                    </label>
                    <div className="group relative">
                      <BadgeCheck className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted transition group-focus-within:text-accent" />
                      <input
                        type="text"
                        name="designation"
                        placeholder="Enter designation"
                        value={form.designation}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-line/65 bg-raised/65 py-3.5 pl-12 pr-4 text-fg outline-none transition placeholder:text-muted focus:border-brand-400/60 focus:bg-fg/10 focus:ring-4 focus:ring-brand-500/10"
                      />
                    </div>
                    {state.errors.designation && (
                      <p className="mt-2 flex items-center text-sm text-rose-400">
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {state.errors.designation}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-secondary">
                      Pin Code
                    </label>
                    <div className="group relative">
                      <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted transition group-focus-within:text-accent" />
                      <input
                        type="text"
                        name="pincode"
                        placeholder="Enter company pincode"
                        value={form.pincode}
                        onChange={handleChange}
                        maxLength={6}
                        className="w-full rounded-xl border border-line/65 bg-raised/65 py-3.5 pl-12 pr-4 text-fg outline-none transition placeholder:text-muted focus:border-brand-400/60 focus:bg-fg/10 focus:ring-4 focus:ring-brand-500/10"
                      />
                    </div>
                    {state.errors.pincode && (
                      <p className="mt-2 flex items-center text-sm text-rose-400">
                        <AlertCircle className="mr-1.5 h-4 w-4" />
                        {state.errors.pincode}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary">
                    Company Address
                  </label>
                  <div className="group relative">
                    <FileText className="absolute left-4 top-4 h-5 w-5 text-muted transition group-focus-within:text-accent" />
                    <textarea
                      name="companyAddress"
                      rows="4"
                      placeholder="Enter company address"
                      value={form.companyAddress}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-line/65 bg-raised/65 py-3.5 pl-12 pr-4 text-fg outline-none transition placeholder:text-muted focus:border-brand-400/60 focus:bg-fg/10 focus:ring-4 focus:ring-brand-500/10"
                    />
                  </div>
                  {state.errors.companyAddress && (
                    <p className="mt-2 flex items-center text-sm text-rose-400">
                      <AlertCircle className="mr-1.5 h-4 w-4" />
                      {state.errors.companyAddress}
                    </p>
                  )}
                </div>

                <AnimatePresence>
                  {state.errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-danger"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{state.errors.submit}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="submit"
                  disabled={state.loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-brand-500 to-teal-500 px-4 py-3.5 font-semibold text-white shadow-lg shadow-brand-500/20 transition disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {state.loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    "Complete Registration"
                  )}
                </motion.button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterStep2;
