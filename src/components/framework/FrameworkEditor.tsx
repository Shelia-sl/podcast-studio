import { useState } from 'react';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Clock, Plus, Trash2, Edit2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { mockFrameworkSections } from '@/data/mock';
import type { FrameworkSection } from '@/types';

// Sortable Section Item
interface SortableSectionProps {
  section: FrameworkSection;
  isEditing: boolean;
  onEdit: () => void;
  onSave: (section: FrameworkSection) => void;
  onDelete: () => void;
}

function SortableSection({ section, isEditing, onEdit, onSave, onDelete }: SortableSectionProps) {
  const [editedSection, setEditedSection] = useState(section);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} 分钟`;
  };

  if (isEditing) {
    return (
      <div className="p-4 rounded-xl border border-primary bg-primary/5 space-y-3">
        <div className="flex gap-3">
          <Input
            value={editedSection.title}
            onChange={(e) => setEditedSection({ ...editedSection, title: e.target.value })}
            placeholder="章节标题"
            className="flex-1"
          />
          <Input
            type="number"
            value={Math.floor(editedSection.duration / 60)}
            onChange={(e) => {
              const mins = parseInt(e.target.value) || 0;
              setEditedSection({ ...editedSection, duration: mins * 60 });
            }}
            placeholder="时长(分钟)"
            className="w-32"
          />
        </div>
        <Textarea
          value={editedSection.description}
          onChange={(e) => setEditedSection({ ...editedSection, description: e.target.value })}
          placeholder="章节描述"
          rows={2}
        />
        <Textarea
          value={editedSection.talkingPoints.join('\n')}
          onChange={(e) => setEditedSection({ 
            ...editedSection, 
            talkingPoints: e.target.value.split('\n').filter(p => p.trim()) 
          })}
          placeholder="讨论要点（每行一个）"
          rows={3}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onEdit}>取消</Button>
          <Button size="sm" onClick={() => onSave(editedSection)}>保存</Button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative p-4 rounded-xl border border-border bg-card hover:border-muted-foreground/30 transition-all"
    >
      <div className="flex items-start gap-3">
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          className="mt-1 p-1 rounded hover:bg-secondary cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </button>

        {/* Time */}
        <div className="text-sm font-mono text-muted-foreground pt-1">
          {formatTime(section.startTime)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{section.title}</h3>
            <Badge variant="secondary" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              {formatDuration(section.duration)}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground mt-1">{section.description}</p>

          {/* Talking Points */}
          {isExpanded && section.talkingPoints.length > 0 && (
            <ul className="mt-3 space-y-1.5 animate-fade-in-up">
              {section.talkingPoints.map((point, index) => (
                <li
                  key={index}
                  className="text-xs text-muted-foreground pl-3 border-l-2 border-primary/30"
                >
                  {point}
                </li>
              ))}
            </ul>
          )}

          {/* Expand/Collapse */}
          {section.talkingPoints.length > 0 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 text-xs text-primary mt-2 hover:underline"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-3 h-3" />
                  收起要点
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3" />
                  查看要点 ({section.talkingPoints.length})
                </>
              )}
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function FrameworkEditor() {
  const [sections, setSections] = useState<FrameworkSection[]>(mockFrameworkSections);
  const [editingId, setEditingId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleSave = (updatedSection: FrameworkSection) => {
    setSections(prev => prev.map(s => s.id === updatedSection.id ? updatedSection : s));
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    setSections(prev => prev.filter(s => s.id !== id));
  };

  const handleAdd = () => {
    const lastSection = sections[sections.length - 1];
    const newSection: FrameworkSection = {
      id: `s${Date.now()}`,
      title: '新章节',
      startTime: lastSection ? lastSection.endTime : 0,
      endTime: lastSection ? lastSection.endTime + 300 : 300,
      duration: 300,
      description: '',
      talkingPoints: [],
      order: sections.length,
    };
    setSections([...sections, newSection]);
    setEditingId(newSection.id);
  };

  // Recalculate times
  const sectionsWithTimes = sections.reduce<FrameworkSection[]>((acc, section, index) => {
    const startTime = index === 0 ? 0 : acc[index - 1].endTime;
    const endTime = startTime + section.duration;
    acc.push({ ...section, startTime, endTime, order: index });
    return acc;
  }, []);

  const totalDuration = sectionsWithTimes[sectionsWithTimes.length - 1]?.endTime || 0;
  const targetDuration = 40 * 60; // 40 minutes
  const durationDiff = totalDuration - targetDuration;

  const formatTotalTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold">播客框架</h1>
          <p className="text-sm text-muted-foreground mt-1">
            规划 40 分钟播客的内容结构
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold font-mono">
                {formatTotalTime(totalDuration)}
              </span>
              <span className="text-sm text-muted-foreground">/ 40:00</span>
            </div>
            <p className={cn(
              'text-xs',
              Math.abs(durationDiff) < 60 ? 'text-emerald-500' : 'text-amber-500'
            )}>
              {durationDiff === 0 
                ? '时长刚好' 
                : durationDiff > 0 
                  ? `超出 ${formatTotalTime(durationDiff)}`
                  : `还需 ${formatTotalTime(-durationDiff)}`
              }
            </p>
          </div>
          <Button onClick={handleAdd} className="gap-2">
            <Plus className="w-4 h-4" />
            添加章节
          </Button>
        </div>
      </div>

      {/* Sections List */}
      <div className="flex-1 overflow-y-auto p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sectionsWithTimes.map(s => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3 max-w-3xl">
              {sectionsWithTimes.map((section) => (
                <SortableSection
                  key={section.id}
                  section={section}
                  isEditing={editingId === section.id}
                  onEdit={() => setEditingId(editingId === section.id ? null : section.id)}
                  onSave={handleSave}
                  onDelete={() => handleDelete(section.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Empty State */}
        {sections.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">还没有章节</h3>
            <p className="text-sm text-muted-foreground mt-1">
              点击右上角按钮添加第一个章节
            </p>
          </div>
        )}
      </div>

      {/* Timeline Preview */}
      <div className="p-4 border-t border-border bg-secondary/30">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden flex">
            {sectionsWithTimes.map((section, index) => (
              <div
                key={section.id}
                className={cn(
                  'h-full transition-all',
                  index % 2 === 0 ? 'bg-primary' : 'bg-primary/60'
                )}
                style={{ width: `${(section.duration / totalDuration) * 100}%` }}
                title={`${section.title} (${formatTotalTime(section.duration)})`}
              />
            ))}
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>00:00</span>
          <span>10:00</span>
          <span>20:00</span>
          <span>30:00</span>
          <span>40:00</span>
        </div>
      </div>
    </div>
  );
}
