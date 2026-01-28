import { useState, useRef, useEffect } from 'react';
import { 
  Bold, 
  Italic, 
  Clock, 
  Link2, 
  Download, 
  Plus, 
  Trash2,
  Users,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { mockScriptLines, users } from '@/data/mock';
import type { ScriptLine, User } from '@/types';

export function ScriptEditor() {
  const [lines, setLines] = useState<ScriptLine[]>(mockScriptLines);
  const [selectedSpeaker, setSelectedSpeaker] = useState<User>(users[0]);
  const [newContent, setNewContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto save simulation
  useEffect(() => {
    const timer = setInterval(() => {
      if (lines.length > 0) {
        setIsSaving(true);
        setTimeout(() => {
          setLastSaved(new Date());
          setIsSaving(false);
        }, 500);
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [lines]);

  const speakers = users.filter(u => u.role !== 'ai');

  const handleAddLine = () => {
    if (!newContent.trim()) return;

    const lastLine = lines[lines.length - 1];
    const newTimestamp = lastLine ? lastLine.timestamp + 15 : 0;

    const newLine: ScriptLine = {
      id: `l${Date.now()}`,
      timestamp: newTimestamp,
      speaker: selectedSpeaker,
      content: newContent.trim(),
    };

    setLines([...lines, newLine]);
    setNewContent('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddLine();
    }
  };

  const handleDeleteLine = (id: string) => {
    setLines(lines.filter(l => l.id !== id));
  };

  const handleEditLine = (line: ScriptLine) => {
    setEditingId(line.id);
    setEditContent(line.content);
  };

  const handleSaveEdit = (id: string) => {
    setLines(lines.map(l => 
      l.id === id ? { ...l, content: editContent } : l
    ));
    setEditingId(null);
    setEditContent('');
  };

  const handleInsertTimestamp = () => {
    const lastLine = lines[lines.length - 1];
    const timestamp = lastLine ? lastLine.timestamp + 15 : 0;
    const formatted = `[${formatTimestamp(timestamp)}] `;
    setNewContent(prev => prev + formatted);
    textareaRef.current?.focus();
  };

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const wordCount = lines.reduce((sum, line) => sum + line.content.length, 0);
  const estimatedDuration = Math.ceil(lines.length * 15 / 60); // Rough estimate

  const handleExport = (format: 'txt' | 'md' | 'docx') => {
    const content = lines.map(line => 
      `[${formatTimestamp(line.timestamp)}] ${line.speaker.name}: ${line.content}`
    ).join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `播客文字稿.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold">文字稿编辑器</h1>
          <p className="text-sm text-muted-foreground mt-1">
            撰写播客对谈内容，支持多人协作编辑
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{lines.length} 行对话</span>
              <span>{wordCount} 字</span>
              <span>约 {estimatedDuration} 分钟</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isSaving ? '保存中...' : `上次保存: ${lastSaved.toLocaleTimeString('zh-CN')}`}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                导出
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport('txt')}>
                导出为 TXT
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('md')}>
                导出为 Markdown
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('docx')}>
                导出为 Word
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-2 p-3 border-b border-border bg-secondary/30">
        {/* Speaker Selector */}
        <div className="flex items-center gap-2 mr-4">
          <Users className="w-4 h-4 text-muted-foreground" />
          <div className="flex gap-1">
            {speakers.map((speaker) => (
              <button
                key={speaker.id}
                onClick={() => setSelectedSpeaker(speaker)}
                className={cn(
                  'flex items-center gap-1.5 px-2 py-1 rounded-lg text-sm transition-colors',
                  selectedSpeaker.id === speaker.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                <Avatar className="w-5 h-5">
                  <AvatarImage src={speaker.avatar} />
                  <AvatarFallback className="text-[8px]">{speaker.name[0]}</AvatarFallback>
                </Avatar>
                {speaker.name}
              </button>
            ))}
          </div>
        </div>

        <div className="w-px h-6 bg-border mx-2" />

        {/* Formatting Tools */}
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleInsertTimestamp}>
          <Clock className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Bold className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Italic className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Link2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Script Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {lines.map((line, index) => (
            <div
              key={line.id}
              className="group flex gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors animate-fade-in-up"
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              {/* Timestamp */}
              <div className="text-sm font-mono text-muted-foreground w-14 shrink-0 pt-1">
                {formatTimestamp(line.timestamp)}
              </div>

              {/* Speaker */}
              <div className="shrink-0">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={line.speaker.avatar} />
                  <AvatarFallback className="text-xs">{line.speaker.name[0]}</AvatarFallback>
                </Avatar>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{line.speaker.name}</span>
                </div>
                
                {editingId === line.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="min-h-[80px]"
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleSaveEdit(line.id)}>保存</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>取消</Button>
                    </div>
                  </div>
                ) : (
                  <p 
                    className="text-sm leading-relaxed cursor-pointer"
                    onClick={() => handleEditLine(line)}
                  >
                    {line.content}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive"
                  onClick={() => handleDeleteLine(line.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          {/* Empty State */}
          {lines.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">还没有内容</h3>
              <p className="text-sm text-muted-foreground mt-1">
                在下方输入框开始撰写文字稿
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-secondary/30">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3">
            <div className="shrink-0">
              <Avatar className="w-9 h-9">
                <AvatarImage src={selectedSpeaker.avatar} />
                <AvatarFallback className="text-xs">{selectedSpeaker.name[0]}</AvatarFallback>
              </Avatar>
            </div>
            <div className="flex-1">
              <Textarea
                ref={textareaRef}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`以 ${selectedSpeaker.name} 的身份输入对话... 按 Enter 发送`}
                className="min-h-[80px] resize-none"
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-muted-foreground">
                  按 Enter 发送，Shift + Enter 换行
                </span>
                <Button 
                  onClick={handleAddLine}
                  disabled={!newContent.trim()}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  添加对话
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
