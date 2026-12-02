'use client'
import LeftSidebar from "@/components/layout/LeftSidebar";
import MainHeader from "@/components/layout/MainHeader";
import RightPanel from "@/components/layout/RightPanel";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useEffect, useState } from "react";
import { usePanelRef } from "react-resizable-panels";

// 1. 必须接收 children 属性
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const chatPanelRef = usePanelRef();
  const [isExpand, setIsExpand] = useState(false)
  const sidebarPanelRef = usePanelRef()

  useEffect(() => {
    const panel = sidebarPanelRef.current
    if (isExpand) panel?.expand()
    else panel?.collapse()
  }, [isExpand, sidebarPanelRef])

  useEffect(() => {
    const panel = chatPanelRef.current;
    if (isChatOpen) panel?.expand();
    else panel?.collapse();
  }, [isChatOpen, chatPanelRef]);
  return (
    <div className="flex flex-col h-screen w-full overflow-hidden">
      
      <header className="h-10 shrink-0 rounded-md mb-1 border">
        <MainHeader />
      </header>

      <ResizablePanelGroup orientation="horizontal" className="flex flex-1 min-h-0 overflow-hidden">
        <ResizablePanel
          panelRef={sidebarPanelRef}
          collapsible
          collapsedSize="0px"
          defaultSize="0px"
          minSize={256}
          onResize={(size) => setIsExpand(size.inPixels > 0)}
          style={{overflow: isExpand ? 'hidden' : 'visible'}}
          className={`rounded-md ${isExpand ? '' : ''}`}
        >
          <LeftSidebar
            isExpand={isExpand}
            onToggleExpand={() => setIsExpand((value) => !value)}
            isChatOpen={isChatOpen}
            onOpenChat={() => setIsChatOpen(true)}
          />
        </ResizablePanel>

        <ResizableHandle 
          withHandle 
          disabled={!isExpand}
          className={isExpand ? undefined : 'hidden'}
        />

        {/* 中栏：渲染 children，并包裹在可滚动容器中 */}
        <ResizablePanel minSize="25%" className="min-w-0 overflow-y-auto rounded-md">
          {children}
        </ResizablePanel>
        
        <ResizableHandle
          withHandle
        />

        <ResizablePanel
          panelRef={chatPanelRef}
          collapsible
          collapsedSize="0px"
          defaultSize="0px"
          minSize="280px"
          onResize={(size) => setIsChatOpen(size.inPixels > 0)}
          className={`min-h-0 overflow-hidden rounded-md ${
            isChatOpen ? 'border' : ''
          }`}
        >
          <div className="relative h-full w-full">
            <RightPanel onClose={()=>setIsChatOpen(false)}/>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
