const PERSONAL_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "protonmail.com",
  "pm.me",
  "zoho.com",
  "mail.com",
  "gmx.com",
  "rediffmail.com",
];

const getDomainFromEmail = (email = "") => {
  const normalized = String(email).trim().toLowerCase();
  const parts = normalized.split("@");
  return parts.length === 2 ? parts[1] : "";
};

const isPersonalEmailDomain = (email = "") => {
  const domain = getDomainFromEmail(email);
  return PERSONAL_EMAIL_DOMAINS.includes(domain);
};

/* 
   Use this for recruiter LOGIN
   Accepts both normal email and company email
*/
export const validateRecruiterLoginEmail = (email = "") => {
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!normalizedEmail) {
    return "Email is required";
  }

  const validEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!validEmailRegex.test(normalizedEmail)) {
    return "Enter a valid email address";
  }

  return "";
};

/* 
   Use this for recruiter REGISTER
   Restricts company/business account to official company email only
*/
export const validateRecruiterEmail = (
  email = "",
  accountType = "company/business"
) => {
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!normalizedEmail) {
    return "Email is required";
  }

  const validEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!validEmailRegex.test(normalizedEmail)) {
    return "Enter a valid email address";
  }

  if (
    accountType === "company/business" &&
    isPersonalEmailDomain(normalizedEmail)
  ) {
    return "Company / Business account must use an official company email";
  }

  return "";
};