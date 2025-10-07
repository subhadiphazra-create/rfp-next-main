import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/shadcn/ui/command";
import { Popover, PopoverTrigger, PopoverContent } from "@/shadcn/ui/popover";
import { Button } from "@/shadcn/ui/button";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";
import { Badge } from "@/shadcn/ui/badge";

export function CustomFormCombobox({
  users,
  value,
  onChange,
  disabled = false,
  placeholder,
  multiple = false, // New prop for multiple selection
}: {
  users: { value: string; label: string }[];
  value: string | string[]; // Updated type to support array
  onChange: (value: string | string[]) => void;
  disabled?: boolean;
  placeholder: string;
  multiple?: boolean; // New prop
}) {
  const [open, setOpen] = useState(false);

  // Handle selection logic
  const handleSelect = (selectedValue: string) => {
    if (multiple) {
      const currentValues = Array.isArray(value) ? value : [];
      const newValues = currentValues.includes(selectedValue)
        ? currentValues.filter((v) => v !== selectedValue)
        : [...currentValues, selectedValue];
      onChange(newValues);
    } else {
      onChange(selectedValue);
      setOpen(false);
    }
  };

  // Check if a value is selected (for multiple mode)
  const isSelected = (userValue: string) => {
    return multiple
      ? Array.isArray(value) && value.includes(userValue)
      : value === userValue;
  };

  // Remove a selected value (for multiple mode)
  const removeValue = (valueToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (Array.isArray(value)) {
      onChange(value.filter((v) => v !== valueToRemove));
    }
  };

  // Display value text
  const getDisplayValue = () => {
    if (multiple) {
      if (!Array.isArray(value) || value.length === 0) return placeholder;
      if (value.length > 2) return `${value.length} selected`;
      return value
        .map((v) => users.find((u) => u.value === v)?.label)
        .join(", ");
    }
    return value
      ? users.find((user) => user.value === value)?.label
      : placeholder;
  };

  return (
    <div className="">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled}
          >
            <div className="flex flex-wrap gap-1 overflow-hidden">
              {multiple && Array.isArray(value) ? (
                value.length === 0 ? (
                  <span className="text-muted-foreground">{placeholder}</span>
                ) : (
                  value.map((val) => {
                    const user = users.find((u) => u.value === val);
                    return (
                      <Badge
                        key={val}
                        variant="secondary"
                        className="mr-1 mb-1 rounded-sm px-1 font-normal"
                      >
                        {user?.label}
                        <button
                          type="button"
                          onClick={(e) => removeValue(val, e)}
                          className="ml-1 rounded-full outline-none hover:bg-accent"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    );
                  })
                )
              ) : (
                getDisplayValue()
              )}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        {!disabled && (
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
            <Command>
              <CommandInput placeholder="Search..." />
              <CommandEmpty>No result found.</CommandEmpty>
              <CommandGroup className="max-h-[300px] overflow-y-scroll">
                {users.map((user) => (
                  <CommandItem
                    key={user.value}
                    onSelect={() => handleSelect(user.value)}
                    className="h-8 text-sm"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        isSelected(user.value) ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {user.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </Command>
          </PopoverContent>
        )}
      </Popover>
    </div>
  );
}
