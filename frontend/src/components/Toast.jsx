import { Toaster } from "react-hot-toast";

export default function Toast() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: "var(--terracotta-800)",
          color: "var(--cream)",
          borderRadius: "var(--radius)",
          boxShadow: "var(--shadow-lg)",
          padding: "12px 16px",
        },
        iconTheme: {
          primary: "var(--ochre)",
          secondary: "var(--terracotta-800)",
        },
      }}
    />
  );
}
