
import { cn } from "@/lib/utils";
import { BusStatus, StudentStatus } from "@/types";

interface BusStatusBadgeProps {
  status: BusStatus | StudentStatus;
  className?: string;
}

const BusStatusBadge = ({ status, className }: BusStatusBadgeProps) => {
  const getStatusColor = (status: BusStatus | StudentStatus) => {
    switch (status) {
      case "On-Time":
        return "bg-status-onTime text-white";
      case "Delayed":
        return "bg-status-delayed text-white";
      case "Arrived":
        return "bg-status-arrived text-white";
      case "En-Route":
        return "bg-status-enRoute text-white";
      case "Cancelled":
        return "bg-red-600 text-white";
      case "On-Board":
        return "bg-status-onBoard text-white";
      case "Missing":
        return "bg-status-missing text-white";
      case "Waiting":
        return "bg-gray-400 text-white";
      case "Absent":
        return "bg-gray-600 text-white";
      default:
        return "bg-gray-300 text-gray-800";
    }
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        getStatusColor(status),
        status === "On-Time" && "animate-pulse-subtle",
        className
      )}
    >
      {status}
    </span>
  );
};

export default BusStatusBadge;
