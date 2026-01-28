import { useState, useMemo } from 'react';
import { Search, Plus, Link2, FileText, Video, Wrench, ExternalLink, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { mockMaterials, currentUser } from '@/data/mock';
import type { Material } from '@/types';

const typeIcons = {
  article: FileText,
  video: Video,
  paper: FileText,
  tool: Wrench,
  other: Link2,
};

const typeLabels = {
  article: '文章',
  video: '视频',
  paper: '论文',
  tool: '工具',
  other: '其他',
};

const typeColors = {
  article: 'bg-blue-500/20 text-blue-400',
  video: 'bg-red-500/20 text-red-400',
  paper: 'bg-purple-500/20 text-purple-400',
  tool: 'bg-emerald-500/20 text-emerald-400',
  other: 'bg-gray-500/20 text-gray-400',
};

export function MaterialsLibrary() {
  const [materials, setMaterials] = useState<Material[]>(mockMaterials);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newMaterial, setNewMaterial] = useState<Partial<Material>>({
    type: 'article',
    tags: [],
  });
  const [newTag, setNewTag] = useState('');

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    materials.forEach(m => m.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags);
  }, [materials]);

  // Filter materials
  const filteredMaterials = useMemo(() => {
    return materials.filter(material => {
      const matchesSearch = !searchQuery || 
        material.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        material.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = !selectedType || material.type === selectedType;
      const matchesTag = !selectedTag || material.tags.includes(selectedTag);
      return matchesSearch && matchesType && matchesTag;
    });
  }, [materials, searchQuery, selectedType, selectedTag]);

  const handleAddMaterial = () => {
    if (!newMaterial.title || !newMaterial.url) return;

    const material: Material = {
      id: `mat${Date.now()}`,
      title: newMaterial.title,
      url: newMaterial.url,
      description: newMaterial.description,
      type: newMaterial.type as Material['type'],
      tags: newMaterial.tags || [],
      addedBy: currentUser,
      addedAt: new Date(),
    };

    setMaterials([material, ...materials]);
    setNewMaterial({ type: 'article', tags: [] });
    setIsAddDialogOpen(false);
  };

  const handleAddTag = () => {
    if (!newTag.trim() || newMaterial.tags?.includes(newTag.trim())) return;
    setNewMaterial({
      ...newMaterial,
      tags: [...(newMaterial.tags || []), newTag.trim()],
    });
    setNewTag('');
  };

  const handleRemoveTag = (tag: string) => {
    setNewMaterial({
      ...newMaterial,
      tags: newMaterial.tags?.filter(t => t !== tag) || [],
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold">素材库</h1>
          <p className="text-sm text-muted-foreground mt-1">
            收集和整理播客相关的参考资料
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              添加素材
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>添加新素材</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">标题</label>
                <Input
                  value={newMaterial.title || ''}
                  onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                  placeholder="素材标题"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">链接</label>
                <Input
                  value={newMaterial.url || ''}
                  onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">类型</label>
                <div className="flex gap-2">
                  {(['article', 'video', 'paper', 'tool', 'other'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setNewMaterial({ ...newMaterial, type })}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-sm transition-colors',
                        newMaterial.type === type
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {typeLabels[type]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">描述</label>
                <Input
                  value={newMaterial.description || ''}
                  onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })}
                  placeholder="简要描述..."
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">标签</label>
                <div className="flex gap-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                    placeholder="添加标签..."
                  />
                  <Button type="button" onClick={handleAddTag} variant="secondary">
                    添加
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {newMaterial.tags?.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
              <Button onClick={handleAddMaterial} className="w-full">
                保存素材
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索素材..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        {/* Type filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType(null)}
            className={cn(
              'text-xs px-3 py-1.5 rounded-full transition-colors',
              selectedType === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            )}
          >
            全部
          </button>
          {Object.entries(typeLabels).map(([type, label]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type === selectedType ? null : type)}
              className={cn(
                'text-xs px-3 py-1.5 rounded-full transition-colors',
                selectedType === type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tag filters */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground py-1.5">标签:</span>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                className={cn(
                  'text-xs px-2 py-1 rounded-full transition-colors',
                  selectedTag === tag
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Materials Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredMaterials.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Link2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">暂无素材</h3>
            <p className="text-sm text-muted-foreground mt-1">
              点击右上角按钮添加第一个素材
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredMaterials.map((material, index) => {
              const Icon = typeIcons[material.type];
              return (
                <div
                  key={material.id}
                  className="group p-4 rounded-xl border border-border bg-card hover:border-muted-foreground/30 transition-all animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
                      typeColors[material.type]
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium line-clamp-1">{material.title}</h3>
                        <a
                          href={material.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 rounded hover:bg-secondary transition-colors shrink-0"
                        >
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </a>
                      </div>
                      
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {material.description}
                      </p>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <div className="flex flex-wrap gap-1">
                          {material.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 bg-secondary text-muted-foreground rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-5 h-5">
                            <AvatarImage src={material.addedBy.avatar} />
                            <AvatarFallback className="text-[8px]">
                              {material.addedBy.name[0]}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-muted-foreground">
                            {material.addedBy.name}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {material.addedAt.toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="p-4 border-t border-border bg-secondary/30">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            共 {materials.length} 个素材
          </span>
          <div className="flex gap-4">
            {Object.entries(typeLabels).map(([type, label]) => {
              const count = materials.filter(m => m.type === type).length;
              if (count === 0) return null;
              return (
                <span key={type} className="text-muted-foreground">
                  {label}: {count}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
