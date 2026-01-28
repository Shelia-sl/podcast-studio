import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopicPool } from '@/components/topics/TopicPool';
import { DiscussionPanel } from '@/components/discussions/DiscussionPanel';
import { FrameworkEditor } from '@/components/framework/FrameworkEditor';
import { MaterialsLibrary } from '@/components/materials/MaterialsLibrary';
import { ScriptEditor } from '@/components/script/ScriptEditor';
import { AIAssistantPanel } from '@/components/ai-assistant/AIAssistantPanel';
import type { ViewType } from '@/types';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('topics');
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>();
  const [aiPanelOpen, setAiPanelOpen] = useState(true);

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
  };

  const handleDiscussTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setCurrentView('discussions');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'topics':
        return (
          <TopicPool
            onSelectTopic={handleSelectTopic}
            onDiscussTopic={handleDiscussTopic}
            selectedTopicId={selectedTopicId}
          />
        );
      case 'discussions':
        return <DiscussionPanel topicId={selectedTopicId} />;
      case 'framework':
        return <FrameworkEditor />;
      case 'materials':
        return <MaterialsLibrary />;
      case 'script':
        return <ScriptEditor />;
      default:
        return <TopicPool onSelectTopic={handleSelectTopic} onDiscussTopic={handleDiscussTopic} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <Header />

      {/* Sidebar */}
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        aiPanelOpen={aiPanelOpen}
        onToggleAIPanel={() => setAiPanelOpen(!aiPanelOpen)}
      />

      {/* Main Content */}
      <main 
        className="fixed transition-all duration-300"
        style={{
          top: '4rem',
          left: '16rem',
          right: aiPanelOpen ? '20rem' : '0',
          bottom: '0',
        }}
      >
        {renderContent()}
      </main>

      {/* AI Assistant Panel */}
      <AIAssistantPanel
        isOpen={aiPanelOpen}
        onClose={() => setAiPanelOpen(false)}
        currentContext={currentView}
      />
    </div>
  );
}

export default App;
