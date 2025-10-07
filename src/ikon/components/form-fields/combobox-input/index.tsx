// import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
// import React from "react";
// import { FormComboboxInputProps } from "../types";
// import { Popover, PopoverContent, PopoverTrigger } from "@/shadcn/ui/popover";
// import { Button } from "@/shadcn/ui/button";
// import { cn } from "@/shadcn/lib/utils";
// import { Check, ChevronsUpDown } from "lucide-react";
// import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shadcn/ui/command";

// export default function FormComboboxInput({ formControl, name, label, placeholder, formDescription, items, disabled, onSelect }: FormComboboxInputProps) {
//   const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
//     const el = e.currentTarget;
//     el.scrollTop += e.deltaY; // manually scroll
//     e.preventDefault(); // prevent parent scroll
//   };
//   return (
//     <>
//       <FormField
//         control={formControl}
//         name={name}
//         render={({ field }) => (
//           <FormItem className="">
//             {label && (
//               <>
//                 <FormLabel>{label}</FormLabel>
//                 <br />
//               </>
//             )}
//             <Popover>
//               <PopoverTrigger asChild className="w-full">
//                 <FormControl>
//                   <Button
//                     variant="outline"
//                     role="combobox"
//                     className={cn(
//                       "justify-between",
//                       !field.value && "text-foreground/50"
//                     )}
//                     disabled={
//                       disabled == true || (disabled && disabled(...arguments))
//                     }
//                   >
//                     {field.value
//                       ? items.find((item) => item.value === field.value)
//                         ?.label || field.value
//                       : placeholder}
//                     <ChevronsUpDown className="opacity-50" />
//                   </Button>
//                 </FormControl>
//               </PopoverTrigger>
//               <PopoverContent className="p-0" align="start">
//                 <Command>
//                   <CommandInput placeholder="Search..." />
//                   <CommandList onWheel={onWheel}>
//                     <CommandEmpty>No items found.</CommandEmpty>
//                     <CommandGroup>
//                       {items.map((item) => (
//                         <CommandItem
//                           // value={(item.label || item.value).toLowerCase()}
//                           value={item.value}
//                           key={item.value}
//                           disabled={
//                             item.disabled === true ||
//                             (typeof item.disabled === "function" &&
//                               item.disabled(item))
//                           }
//                           onSelect={() => {
//                             field.onChange(item.value);
//                             onSelect?.(item.value);
//                           }}
//                         >
//                           {item.label || item.value}
//                           <Check
//                             className={cn(
//                               "ml-auto",
//                               item.value === field.value
//                                 ? "opacity-100"
//                                 : "opacity-0"
//                             )}
//                           />
//                         </CommandItem>
//                       ))}
//                     </CommandGroup>
//                   </CommandList>
//                 </Command>
//               </PopoverContent>
//             </Popover>
//             {formDescription && (
//               <FormDescription>{formDescription}</FormDescription>
//             )}
//             <FormMessage />
//           </FormItem>
//         )}
//       />
//     </>
//   );
// }

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/shadcn/ui/form";
import React, { useState, useEffect, useRef, useCallback } from "react"; // Added useState, useEffect, useRef, useCallback
import { Popover, PopoverContent, PopoverTrigger } from "@/shadcn/ui/popover";
import { Button } from "@/shadcn/ui/button";
import { cn } from "@/shadcn/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shadcn/ui/command";
import { FormComboboxInputProps } from "../types"; // Assuming this path is correct

export default function FormComboboxInput({ formControl, name, label, placeholder, formDescription, items, disabled, onSelect }: FormComboboxInputProps) {
  const [search, setSearch] = useState(""); // State for search input
  const [open, setOpen] = useState(false);

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.scrollTop += e.deltaY; // manually scroll
    e.preventDefault(); // prevent parent scroll
  };

  // Filter items based on search input
  const filteredItems = items.filter((item) =>
    (item.label || item.value).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <FormField
        control={formControl}
        name={name}
        render={({ field }) => (
          <FormItem className="">
            {label && (
              <>
                <FormLabel>{label}</FormLabel>
                <br />
              </>
            )}
            <Popover
              open={open}
              onOpenChange={(open) => {
                setOpen(open);

                if (!open) {
                  setSearch('');
                }
              }}
            >
              <PopoverTrigger asChild className="w-full">
                <FormControl>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "justify-between px-3 py-2 h-10", // Added padding and height for better aesthetics
                      !field.value && "text-foreground/50"
                    )}
                    disabled={
                      disabled === true || (disabled && disabled(...arguments))
                    }
                  >
                    {/* Content for the button/trigger */}
                    <span className="flex-1 text-left truncate"> {/* Added truncate and flex-1 */}
                      {field.value
                        ? items.find((item) => item.value === field.value)
                          ?.label || field.value
                        : placeholder}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" /> {/* Added shrink-0 */}
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent
                className="p-0 min-w-[var(--radix-popover-trigger-width)]" // Ensures at least trigger width
                style={{
                  width: 'max-content', // Allow to grow with content
                  maxWidth: 'min(500px, 90vw)' // Cap at 500px or 90% of viewport width, whichever is smaller
                }}
                align="start"
              >
                <Command>
                  <CommandInput
                    placeholder="Search..."
                    value={search} // Bind search state
                    onValueChange={setSearch} // Update search state
                  />
                  <CommandList onWheel={onWheel}>
                    <CommandEmpty>No items found.</CommandEmpty>
                    <CommandGroup>
                      {filteredItems.map((item) => ( // Map over filteredItems
                        <CommandItem
                          value={item.label || item.value} // Use label for command searchability
                          key={item.value}
                          disabled={
                            item.disabled === true ||
                            (typeof item.disabled === "function" &&
                              item.disabled(item))
                          }
                          onSelect={() => {
                            field.onChange(item.value);
                            setSearch('');
                            setOpen(false);
                            onSelect?.(item.value);
                            // Close the popover after selection (optional, but common for single-select)
                            // This usually happens automatically with Popover.
                          }}
                        >
                          {item.label || item.value}
                          <Check
                            className={cn(
                              "ml-auto h-4 w-4", // Added h-4 w-4 for consistent size
                              item.value === field.value
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {formDescription && (
              <FormDescription>{formDescription}</FormDescription>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
