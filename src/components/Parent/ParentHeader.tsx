
import React from "react";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import BusStatusBadge from "@/components/BusStatusBadge";
import { ChildSelector } from "@/components/Parent/ChildSelector";

interface Child {
  id: string;
  name: string;
}

interface ParentHeaderProps {
  currentChild: Child | null;
  onChildChange: (child: Child | null) => void;
  bus: any;
  onSettingsClick: () => void;
}

export const ParentHeader = ({ currentChild, onChildChange, bus, onSettingsClick }: ParentHeaderProps) => {
  return (
    <header className="bg-white shadow-sm p-4 border-b">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center">
          <ChildSelector 
            currentChild={currentChild}
            onChildChange={onChildChange}
          />
          {bus && (
            <div className="ml-4 flex items-center">
              <div className="bg-bus text-bus-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold">
                {bus.number}
              </div>
              <div className="ml-2">
                <h1 className="text-xl font-semibold text-gray-900">Bus #{bus.number}</h1>
                {bus.route && (
                  <p className="text-sm text-gray-500">{bus.route}</p>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          {bus && <BusStatusBadge status={bus.status} />}
          <Button 
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
            onClick={onSettingsClick}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
