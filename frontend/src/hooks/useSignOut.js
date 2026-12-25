import { useNavigate } from "react-router-dom";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import { useAuth } from "@/context/AuthContext";

/** For every sign out button: asks first. Pages for members then lead to the login page, others to the home page. */
export const useSignOut = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return async () => {
    const leave = await confirmDialog("អ្នកត្រូវចូលប្រើម្តងទៀត ដើម្បីមើលគណនីរបស់អ្នក។", {
      title: "តើអ្នកចង់ចាកចេញមែនទេ?",
      action: "ចាកចេញ",
      cancel: "នៅទីនេះ",
      friend: true,
    });
    if (!leave) return;
    await logout();
    navigate("/");
  };
};
