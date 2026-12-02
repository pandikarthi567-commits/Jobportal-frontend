/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Building2,
  Mail,
  MapPin,
  Briefcase,
  Users,
  Hash,
  Upload,
  ArrowLeft,
  Save,
  UserCircle2,
  BadgeInfo,
  Layers3,
  FileText,
  BadgeCheck,
} from "lucide-react";
import RecruiterHeader from "./RecruiterHeader";

import { BASE_URL } from "../utils/apiPaths";

const RecruiterProfile = () => {
  const navigate = useNavigate();
  const token =
    localStorage.getItem("recruiterToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("userToken");

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    accountType: "",
    hiringFor: "",
    companyName: "",
    industry: "",
    employeesRange: "",
    designation: "",
    pincode: "",
    companyAddress: "",
    companyDescription: "",
    logo: "",
  });

  const [logoFile, setLogoFile] = useState(null);
  const [previewLogo, setPreviewLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/recruiter/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/recruiter/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Invalid server response");
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch recruiter profile");
        }

        const recruiterData = data?.recruiter || data;

        setProfile({
          fullName: recruiterData?.fullName || recruiterData?.name || "",
          email: recruiterData?.email || "",
          accountType: recruiterData?.accountType || "",
          hiringFor: recruiterData?.hiringFor || "",
          companyName: recruiterData?.companyName || "",
          industry: recruiterData?.industry || "",
          employeesRange: recruiterData?.employeesRange || "",
          designation: recruiterData?.designation || "",
          pincode: recruiterData?.pincode || "",
          companyAddress:
            recruiterData?.companyAddress || recruiterData?.address || "",
          companyDescription: recruiterData?.companyDescription || "",
          logo: recruiterData?.logo || "",
        });

        localStorage.setItem("recruiter", JSON.stringify(recruiterData || {}));

        if (recruiterData?.logo) {
          setPreviewLogo(
            recruiterData.logo.startsWith("http")
              ? recruiterData.logo
              : `${BASE_URL}${recruiterData.logo}`
          );
        } else {
          setPreviewLogo("");
        }
      } catch (error) {
        alert(error.message || "Unable to load profile");
        localStorage.removeItem("recruiterToken");
        localStorage.removeItem("token");
        localStorage.removeItem("userToken");
        localStorage.removeItem("user");
        localStorage.removeItem("recruiter");
        navigate("/recruiter/login");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file");
      return;
    }

    setLogoFile(file);
    setPreviewLogo(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("fullName", profile.fullName);
      formData.append("companyName", profile.companyName);
      formData.append("designation", profile.designation);
      formData.append("employeesRange", profile.employeesRange);
      formData.append("pincode", profile.pincode);
      formData.append("companyAddress", profile.companyAddress);
      formData.append("companyDescription", profile.companyDescription);
      formData.append("industry", profile.industry);
      formData.append("hiringFor", profile.hiringFor);
      formData.append("accountType", profile.accountType);

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const res = await fetch(`${BASE_URL}/api/recruiter/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Invalid server response");
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update recruiter profile");
      }

      const updatedRecruiter = data?.recruiter || data;

      setProfile({
        fullName: updatedRecruiter?.fullName || updatedRecruiter?.name || "",
        email: updatedRecruiter?.email || "",
        accountType: updatedRecruiter?.accountType || "",
        hiringFor: updatedRecruiter?.hiringFor || "",
        companyName: updatedRecruiter?.companyName || "",
        industry: updatedRecruiter?.industry || "",
        employeesRange: updatedRecruiter?.employeesRange || "",
        designation: updatedRecruiter?.designation || "",
        pincode: updatedRecruiter?.pincode || "",
        companyAddress:
          updatedRecruiter?.companyAddress || updatedRecruiter?.address || "",
        companyDescription: updatedRecruiter?.companyDescription || "",
        logo: updatedRecruiter?.logo || "",
      });

      setPreviewLogo(
        updatedRecruiter?.logo
          ? updatedRecruiter.logo.startsWith("http")
            ? updatedRecruiter.logo
            : `${BASE_URL}${updatedRecruiter.logo}`
          : ""
      );

      localStorage.setItem("recruiter", JSON.stringify(updatedRecruiter || {}));

      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...updatedRecruiter,
        })
      );

      setLogoFile(null);
      alert("Recruiter profile updated successfully");
    } catch (error) {
      alert(error.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="portal-page min-h-screen bg-canvas">
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="rounded-2xl border border-line/65 bg-raised/65 px-8 py-10 text-lg text-fg shadow-lg shadow-black/12 backdrop-blur-xl">
            Loading recruiter profile...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-page min-h-screen bg-canvas text-fg">
      <RecruiterHeader active="profile" subtitle="Recruiter Profile" />

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-2xl border border-line/65 bg-gradient-to-r from-raised via-raised to-raised p-6 shadow-lg shadow-black/12"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-medium text-accent">
                <BadgeCheck size={13} />
                Recruiter Account Center
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">
                Manage Recruiter Profile
              </h2>
              <p className="mt-2 max-w-2xl text-secondary">
                Update recruiter information, company details, and branding to
                keep your hiring profile professional and complete.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/recruiter/dashboard")}
                className="inline-flex items-center gap-2 rounded-2xl border border-line/65 bg-raised/65 px-5 py-3 font-medium transition hover:bg-fg/10"
              >
                <ArrowLeft size={18} />
                Back to Dashboard
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 text-fg shadow-lg shadow-black/12 backdrop-blur-xl lg:col-span-1"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                {previewLogo ? (
                  <img
                    src={previewLogo}
                    alt="Company Logo"
                    className="h-32 w-32 rounded-2xl border-4 border-brand-400 object-cover shadow-lg"
                  />
                ) : (
                  <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-4 border-brand-400 bg-raised/65 shadow-lg">
                    <Building2 size={50} className="text-accent" />
                  </div>
                )}
              </div>

              <h2 className="mt-5 text-2xl font-bold">
                {profile.companyName || "Company Name"}
              </h2>

              <p className="mt-1 text-accent">
                {profile.designation || "Recruiter Designation"}
              </p>

              <div className="mt-6 w-full space-y-3 text-left">
                <ProfileItem
                  icon={<UserCircle2 className="text-accent" size={18} />}
                  text={profile.fullName || "Recruiter Name"}
                />

                <ProfileItem
                  icon={<Mail className="text-accent" size={18} />}
                  text={profile.email || "Email"}
                />

                <ProfileItem
                  icon={<BadgeInfo className="text-accent" size={18} />}
                  text={profile.accountType || "Account Type"}
                />

                <ProfileItem
                  icon={<Layers3 className="text-accent" size={18} />}
                  text={profile.hiringFor || "Hiring For"}
                />

                <ProfileItem
                  icon={<Users className="text-accent" size={18} />}
                  text={profile.employeesRange || "Employees Range"}
                />
              </div>

              <label className="mt-6 w-full cursor-pointer">
                <div className="flex items-center justify-center gap-2 rounded-xl  px-4 py-3 font-medium text-fg transition hover:bg-brand-600">
                  <Upload size={18} />
                  Upload Company Logo
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-6 border-t border-line/65 pt-6">
              <h3 className="mb-4 text-lg font-semibold text-fg">
                Company Overview
              </h3>

              <div className="space-y-3">
                <MiniOverviewRow
                  icon={<Building2 size={16} />}
                  label="Company"
                  value={profile.companyName || "Not available"}
                />
                <MiniOverviewRow
                  icon={<Briefcase size={16} />}
                  label="Industry"
                  value={profile.industry || "Not available"}
                />
                <MiniOverviewRow
                  icon={<Users size={16} />}
                  label="Employees"
                  value={profile.employeesRange || "Not available"}
                />
                <MiniOverviewRow
                  icon={<Hash size={16} />}
                  label="Pincode"
                  value={profile.pincode || "Not available"}
                />
                <MiniOverviewRow
                  icon={<FileText size={16} />}
                  label="Company Description"
                  value={profile.companyDescription || "Not available"}
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="portal-card rounded-2xl border border-line/65 bg-raised/65 p-6 text-fg shadow-lg shadow-black/12 backdrop-blur-xl lg:col-span-2 md:p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <h3 className="mb-4 border-b border-line/65 pb-3 text-xl font-semibold">
                  Recruiter Information
                </h3>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <InputField
                    icon={<UserCircle2 size={18} />}
                    label="Full Name"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                  />

                  <InputField
                    icon={<Mail size={18} />}
                    label="Email"
                    name="email"
                    type="email"
                    value={profile.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    readOnly
                  />

                  <InputField
                    icon={<BadgeInfo size={18} />}
                    label="Account Type"
                    name="accountType"
                    value={profile.accountType}
                    onChange={handleChange}
                    placeholder="Account type"
                  />

                  <InputField
                    icon={<Briefcase size={18} />}
                    label="Designation"
                    name="designation"
                    value={profile.designation}
                    onChange={handleChange}
                    placeholder="Enter designation"
                  />
                </div>
              </div>

              <div>
                <h3 className="mb-4 border-b border-line/65 pb-3 text-xl font-semibold">
                  Company Information
                </h3>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <InputField
                    icon={<Building2 size={18} />}
                    label="Company Name"
                    name="companyName"
                    value={profile.companyName}
                    onChange={handleChange}
                    placeholder="Enter company name"
                  />

                  <InputField
                    icon={<Layers3 size={18} />}
                    label="Hiring For"
                    name="hiringFor"
                    value={profile.hiringFor}
                    onChange={handleChange}
                    placeholder="Hiring for"
                  />

                  <InputField
                    icon={<Briefcase size={18} />}
                    label="Industry"
                    name="industry"
                    value={profile.industry}
                    onChange={handleChange}
                    placeholder="Enter industry"
                  />

                  <InputField
                    icon={<Users size={18} />}
                    label="Employees Range"
                    name="employeesRange"
                    value={profile.employeesRange}
                    onChange={handleChange}
                    placeholder="Ex: 51-200"
                  />

                  <InputField
                    icon={<Hash size={18} />}
                    label="Pincode"
                    name="pincode"
                    value={profile.pincode}
                    onChange={handleChange}
                    placeholder="Enter pincode"
                  />

                  <div className="md:col-span-2">
                    <InputField
                      icon={<MapPin size={18} />}
                      label="Company Address"
                      name="companyAddress"
                      value={profile.companyAddress}
                      onChange={handleChange}
                      placeholder="Enter company address"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <TextAreaField
                      icon={<FileText size={18} />}
                      label="Company Description"
                      name="companyDescription"
                      value={profile.companyDescription}
                      onChange={handleChange}
                      placeholder="Enter company description"
                      rows={6}
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-4 border-b border-line/65 pb-3 text-xl font-semibold">
                  Profile Summary
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <SummaryInfoCard
                    icon={<UserCircle2 size={18} />}
                    label="Recruiter"
                    value={profile.fullName || "Not available"}
                  />
                  <SummaryInfoCard
                    icon={<Building2 size={18} />}
                    label="Company"
                    value={profile.companyName || "Not available"}
                  />
                  <SummaryInfoCard
                    icon={<Mail size={18} />}
                    label="Email"
                    value={profile.email || "Not available"}
                  />
                  <SummaryInfoCard
                    icon={<FileText size={18} />}
                    label="Industry"
                    value={profile.industry || "Not available"}
                  />
                  <SummaryInfoCard
                    icon={<BadgeInfo size={18} />}
                    label="Account Type"
                    value={profile.accountType || "Not available"}
                  />
                  <SummaryInfoCard
                    icon={<FileText size={18} />}
                    label="Company Description"
                    value={profile.companyDescription || "Not available"}
                  />
                </div>
              </div>

              <div className="flex flex-col justify-end gap-4 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate("/recruiter/dashboard")}
                  className="rounded-xl border border-line/65 bg-raised/65 px-6 py-3 transition hover:bg-fg/10"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl  px-6 py-3 font-semibold text-fg transition hover:bg-brand-600 disabled:opacity-60"
                >
                  <Save size={18} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const ProfileItem = ({ icon, text }) => {
  return (
    <div className="portal-card flex items-center gap-3 rounded-xl border border-line/65 bg-raised p-3">
      {icon}
      <span className="text-sm">{text}</span>
    </div>
  );
};

const MiniOverviewRow = ({ icon, label, value }) => {
  return (
    <div className="portal-card flex items-start gap-3 rounded-xl border border-line/65 bg-raised p-3">
      <div className="mt-0.5 text-accent">{icon}</div>
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="break-words text-sm text-fg">{value}</p>
      </div>
    </div>
  );
};

const SummaryInfoCard = ({ icon, label, value }) => {
  return (
    <div className="portal-card rounded-2xl border border-line/65 bg-raised p-4">
      <div className="mb-2 flex items-center gap-2 text-accent">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="break-words text-sm text-secondary">{value}</p>
    </div>
  );
};

const InputField = ({
  icon,
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  readOnly = false,
}) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-secondary">
        {label}
      </label>

      <div
        className={`flex items-center gap-3 rounded-2xl border bg-raised px-4 py-3 ${
          readOnly
            ? "border-gray-600 opacity-80"
            : "border-line/65 focus-within:border-brand-400"
        } transition`}
      >
        <span className="text-accent">{icon}</span>

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          className="w-full bg-transparent text-fg outline-none placeholder:text-muted"
        />
      </div>
    </div>
  );
};

const TextAreaField = ({
  icon,
  label,
  name,
  value,
  onChange,
  placeholder,
  rows = 5,
  readOnly = false,
}) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-secondary">
        {label}
      </label>

      <div
        className={`flex items-start gap-3 rounded-2xl border bg-raised px-4 py-3 ${
          readOnly
            ? "border-gray-600 opacity-80"
            : "border-line/65 focus-within:border-brand-400"
        } transition`}
      >
        <span className="mt-1 text-accent">{icon}</span>

        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={rows}
          className="w-full resize-none bg-transparent text-fg outline-none placeholder:text-muted"
        />
      </div>
    </div>
  );
};

export default RecruiterProfile;
