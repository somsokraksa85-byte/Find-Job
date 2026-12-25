import toast from "react-hot-toast";

const copyLink = async (path) => {
  try {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    toast.success("បានចម្លងតំណ");
  } catch {
    toast.error("មិនអាចចម្លងបានទេ");
  }
};

/** Copies the address of a company's or a job's public page */
export const copyCompanyLink = (id) => copyLink(`/companies/${id}`);
export const copyJobLink = (id) => copyLink(`/jobs/${id}`);
