import { Menu, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  title: string;
  onNewJob?: () => void;
}

export default function Header({ title, onNewJob }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        <div className="flex items-center">
          <Button variant="ghost" size="sm" className="md:hidden p-2 text-gray-600" data-testid="button-menu-mobile">
            <Menu className="w-4 h-4" />
          </Button>
          <h1 className="ml-4 md:ml-0 text-2xl font-semibold text-gray-900" data-testid="text-page-title">
            {title}
          </h1>
        </div>
        {onNewJob && (
          <div className="flex items-center space-x-4">
            <Button onClick={onNewJob} data-testid="button-new-job">
              <Plus className="w-4 h-4 mr-2" />
              New Job
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
