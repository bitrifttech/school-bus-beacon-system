
import { Bus } from "@/types";

export const formatBusDisplay = (bus: Bus | null): string => {
  if (!bus) return "-";
  return `#${bus.number} ${bus.name || ""}`.trim();
};

export const formatUserName = (firstName: string | null, lastName: string | null): string => {
  return `${firstName || ""} ${lastName || ""}`.trim() || "Unknown User";
};

export const formatStudentInitials = (name: string): string => {
  return name.split(" ").map((n) => n[0]).join("");
};

export const formatGrade = (grade: number | null): string => {
  return grade ? `Grade ${grade}` : "-";
};
