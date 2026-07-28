export interface AuthFormProps {
  mode: "login" | "signup";
  onNavigating?: () => void;
  onDismissConfirmationNotice?: () => void;
}
