
import React from "react";
import { Clock } from "lucide-react";

interface Child {
  id: string;
  name: string;
}

interface ParentFooterProps {
  currentChild: Child | null;
  bus: any;
  mapEta: number | null;
}

export const ParentFooter = ({ currentChild, bus, mapEta }: ParentFooterProps) => {
  const formatETA = (minutes: number | null) => {
    if (minutes === null) return "Calculating...";
    if (minutes === 0) return "Arriving now";
    if (minutes === 1) return "1 minute";
    return `${minutes} minutes`;
  };

  return (
    <div className="bg-white shadow-lg border-t p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col space-y-2">
          {currentChild && (
            <div className="text-sm text-gray-600">
              Viewing bus information for: <span className="font-medium">{currentChild.name}</span>
            </div>
          )}
          <div className="flex items-center">
            <Clock className="w-5 h-5 text-gray-600 mr-2" />
            <div>
              <div className="font-medium">Estimated arrival</div>
              <div className="text-xl font-bold">
                {bus?.status === "Cancelled" 
                  ? "Cancelled" 
                  : formatETA(mapEta)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
