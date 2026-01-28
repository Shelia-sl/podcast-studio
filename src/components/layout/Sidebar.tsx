import { 
  Lightbulb, 
  MessageSquare, 
  LayoutList, 
  FolderOpen, 
  FileText,
  ChevronDown,
  Users,
  Bot
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import type { ViewType } from '@/types';
import { users } from '@/data/mock';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  aiPanelOpen: boolean;
  onToggleAIPanel: () => void;
}

interface NavItem {
  id: ViewType;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  { id: 'topics', label: '选题池', icon: Lightbulb, badge: 'AI生成' },
  { id: 'discussions', label: '讨论区', icon: MessageSquare },
  { id: 'framework', label: '播客框架', icon: LayoutList },
  { id: 'materials', label: '素材库', icon: FolderOpen },
  { id: 'script', label: '文字稿', icon: FileText },
];

export function Sidebar({ currentView, onViewChange, aiPanelOpen, onToggleAIPanel }: SidebarProps) {
  const collaborators = users.filter(u => u.role !== 'ai');
  const aiUser = users.find(u => u.role === 'ai');

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-background border-r border-border flex flex-col">
      {/* Workspace Title */}
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          AI 播客工作室
        </h2>
        <p className="text-xs text-muted-foreground mt-1">本周选题：AI 大模型新动态</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200',
                isActive 
                  ? 'bg-primary/10 text-primary border-l-2 border-l-primary' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* AI Assistant Toggle */}
        <div className="pt-4 mt-4 border-t border-border">
          <button
            onClick={onToggleAIPanel}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200',
              aiPanelOpen
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            <Bot className="w-4 h-4" />
            <span className="flex-1 text-left">AI 助手</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          </button>
        </div>
      </nav>

      {/* Collaborators */}
      <div className="p-4 border-t border-border">
        <Collapsible defaultOpen>
          <CollapsibleTrigger className="flex items-center gap-2 w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronDown className="w-4 h-4" />
            <Users className="w-4 h-4" />
            <span>协作成员 ({collaborators.length})</span>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-3 space-y-2">
              {collaborators.map((user) => (
                <div key={user.id} className="flex items-center gap-2">
                  <div className="relative">
                    <Avatar className="w-7 h-7">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="text-xs">{user.name[0]}</AvatarFallback>
                    </Avatar>
                    {user.isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full" />
                    )}
                  </div>
                  <span className="text-sm">{user.name}</span>
                  {user.role === 'host' && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary rounded-full">
                      主持
                    </span>
                  )}
                </div>
              ))}
              {aiUser && (
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Avatar className="w-7 h-7 bg-primary/20">
                      <AvatarImage src={aiUser.avatar} />
                      <AvatarFallback className="text-xs">AI</AvatarFallback>
                    </Avatar>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full" />
                  </div>
                  <span className="text-sm">{aiUser.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">
                    AI
                  </span>
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </aside>
  );
}
