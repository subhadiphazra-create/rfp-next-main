import { Badge } from "./badge";
import { ReactNode } from "react";

type BadgeVariant = "success" | "warning" | "danger" | "info" | "default";

interface StatusBadgeProps {
  label?: string;
  bgColor?: string;
  txtColor?: string;
  className?: string;
  icon?: ReactNode;
  variant?: BadgeVariant; // New variant prop
}

export function CustomBadge({
  label,
  bgColor,
  txtColor,
  className,
  icon,
  variant,
}: StatusBadgeProps) {
  // Define variant colors
  const getVariantColors = (variant: BadgeVariant) => {
    switch (variant) {
      case "success":
        return { backgroundColor: "#22c55e", color: "white" }; // Green
      case "warning":
        return { backgroundColor: "#eab308", color: "white" }; // Yellow
      case "danger":
        return { backgroundColor: "#ef4444", color: "white" }; // Red
      case "info":
        return { backgroundColor: "#3b82f6", color: "white" }; // Blue
      case "default":
      default:
        return { backgroundColor: "#6b7280", color: "white" }; // Gray
    }
  };

  // Use variant colors if variant is provided, otherwise use custom colors
  const colors = variant
    ? getVariantColors(variant)
    : { backgroundColor: bgColor, color: txtColor || "black" };

  return (
    <Badge
      className={`${className} ${
        icon
          ? "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full"
          : ""
      }`}
      style={{
        ...colors,
        border: "none",
        width: "auto", // ✅ Auto width
        display: "inline-flex", // ✅ Inline flex for natural sizing
        whiteSpace: "nowrap", // ✅ Prevent text wrapping
      }}
    >
      {icon && <span className="flex items-center">{icon}</span>}
      {label.toUpperCase()}
    </Badge>
  );
}
