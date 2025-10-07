import SearchInput from '@/ikon/components/search-input';
import { ScrollArea } from '@/shadcn/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip';
import { icons, LucideIcon, SearchX } from 'lucide-react';
import { ReactNode, useEffect, useMemo, useState } from 'react';

interface Props {
  icon: string;
  onIconSelection?: (icon: string) => void;
}

const ALL_ICONS: Record<string, LucideIcon> = icons;
const ALL_ICON_NAMES = Object.keys(ALL_ICONS);

function getIcon(icon: string): ReactNode {
  const IconNode = ALL_ICONS[icon];
  return <IconNode size={16} />;
}

export default function IconForm({ icon, onIconSelection }: Props) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIcon, setSelectedIcon] = useState<string>(icon);

  const filteredIconNames = useMemo(() => {
    if (!searchQuery.length) {
      return ALL_ICON_NAMES;
    }

    return ALL_ICON_NAMES.filter(name =>
      name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  useEffect(() => {
    onIconSelection?.(selectedIcon);
  }, [selectedIcon, onIconSelection]);

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex gap-2'>

        <div className='flex-grow'>
          <SearchInput
            placeholder='Search icons...'
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value.toLowerCase())}
          />
        </div>

        <div className='border rounded-md px-2 py-1 flex items-center gap-2 text-sm text-gray-300'>
          {selectedIcon ? (
            <>
              <span className='text-gray-500'>You selected:</span>
              {getIcon(selectedIcon)}
              {selectedIcon}
            </>
          ) : (
            <>Select an icon</>
          )}
        </div>

      </div>

      <ScrollArea className='w-full h-[60vh] pe-3'>
        {filteredIconNames.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {filteredIconNames.map((name) => {
              const IconComponent = ALL_ICONS[name];
              const isSelected = selectedIcon === name;

              return (
                <Tooltip key={name}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setSelectedIcon((prev) => prev === name ? '' : name)}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all aspect-square${isSelected
                        ? 'bg-teal-500/10 border-teal-500'
                        : 'bg-gray-800/50 border-gray-700 hover:border-teal-600 hover:bg-gray-700/50'
                        }`}
                    >
                      <IconComponent
                        className={`h-8 w-8 ${isSelected ? 'text-teal-400' : 'text-gray-300'}`}
                        strokeWidth={1.5}
                      />
                      <span className="text-xs text-center text-gray-400 truncate w-full">
                        {name}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{name}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        ) : (
          <div className='w-full h-[60vh] flex flex-col items-center justify-center'>
            <div className="flex flex-col gap-2 items-center">
              <SearchX size={32} strokeWidth={1.5} />
              <p>No icons found for "{searchQuery}".</p>
            </div>
            <div className="min-h-16 w-full"></div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
