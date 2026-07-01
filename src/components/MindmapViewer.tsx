/**
 * components/MindmapViewer.tsx
 * Component hiển thị sơ đồ tư duy tương tác
 * 
 * Chức năng chính:
 * - Render Markdown thành visual mindmap
 * - Zoom in/out
 * - Pan (kéo thả di chuyển canvas)
 * - Export PNG/SVG
 * - Responsive design
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Copy,
  Download,
  Maximize2,
  FileDown,
} from 'lucide-react';
import html2canvas from 'html2canvas';

interface MindmapViewerProps {
  markdown: string;
  isLoading?: boolean;
}

// Biểu diễn cây Markdown dưới dạng các node
interface TreeNode {
  content: string;
  level: number;
  children: TreeNode[];
  isBullet?: boolean;
}

interface LayoutNode extends TreeNode {
  x: number;
  y: number;
  width: number;
  height: number;
  subtreeWidth: number;
  children: LayoutNode[];
}

export default function MindmapViewer({
  markdown,
  isLoading = false,
}: MindmapViewerProps) {
  // ============================================================================
  // REFS & STATE
  // ============================================================================

  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [tree, setTree] = useState<TreeNode | null>(null);

  // ============================================================================
  // PARSE MARKDOWN TO TREE
  // ============================================================================

  /**
   * Parse Markdown thành cấu trúc cây
   */
  const parseMarkdownToTree = (md: string): TreeNode | null => {
    const lines = md.trim().split('\n').filter(l => l.trim());
    if (lines.length === 0) return null;

    const getHeadingLevel = (line: string) => {
      let level = 0;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '#') level++;
        else break;
      }
      return level;
    };

    const getContent = (line: string) => {
      return line.replace(/^#+\s+/, '').replace(/^-\s+/, '').trim();
    };

    const root: TreeNode = {
      content: 'Root',
      level: 0,
      children: [],
      isBullet: false,
    };

    let stack: TreeNode[] = [root];

    for (const line of lines) {
      if (!line.trim()) continue;

      const isBullet = /^\s*-\s+/.test(line);
      while (isBullet && stack.length > 1 && stack[stack.length - 1].isBullet) {
        stack.pop();
      }

      const level = isBullet ? Math.max(stack.length, 1) : getHeadingLevel(line);
      const content = getContent(line);

      if (level === 0) continue;

      // Điều chỉnh stack dựa trên level
      while (stack.length > level) {
        stack.pop();
      }

      const newNode: TreeNode = {
        content,
        level,
        children: [],
        isBullet,
      };

      const parent = stack[stack.length - 1];
      parent.children.push(newNode);
      stack[level] = newNode;
    }

    return root.children.length > 0 ? root : null;
  };

  useEffect(() => {
    if (!markdown) {
      setTree(null);
      return;
    }
    const parsed = parseMarkdownToTree(markdown);
    if (parsed?.children.length === 1) {
      setTree(parsed.children[0]);
      return;
    }
    setTree(parsed);
  }, [markdown]);

  // ============================================================================
  // ZOOM HANDLERS
  // ============================================================================

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleFitScreen = () => {
    setZoomLevel(1);
    setOffset({ x: 0, y: 0 });
  };

  // ============================================================================
  // PAN HANDLERS
  // ============================================================================

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsPanning(true);
    setPanStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;

    const deltaX = e.clientX - panStart.x;
    const deltaY = e.clientY - panStart.y;

    setOffset(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY,
    }));

    setPanStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const direction = e.deltaY > 0 ? -0.1 : 0.1;
    setZoomLevel(prev => Math.min(Math.max(prev + direction, 0.5), 3));
  };

  // ============================================================================
  // EXPORT HANDLERS
  // ============================================================================

  /**
   * Export mindmap as PNG
   */
  const handleExportPNG = async () => {
    if (!containerRef.current) return;

    try {
      const canvas = await html2canvas(containerRef.current, {
        backgroundColor: '#0f172a',
        scale: 2,
      });

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'mindmap.png';
      link.click();
    } catch (error) {
      console.error('Error exporting PNG:', error);
      alert('Không thể xuất PNG');
    }
  };

  /**
   * Export mindmap as SVG
   */
  const handleExportSVG = () => {
    try {
      const svg = containerRef.current?.querySelector('svg');
      if (!svg) return;

      const clonedSvg = svg.cloneNode(true) as SVGSVGElement;
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(clonedSvg);

      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'mindmap.svg';
      link.click();

      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Error exporting SVG:', error);
      alert('Không thể xuất SVG');
    }
  };

  /**
   * Copy Markdown to clipboard
   */
  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      alert('✓ Đã copy Markdown');
    } catch (error) {
      alert('Không thể copy');
    }
  };

  // ============================================================================
  // RENDER NODE
  // ============================================================================

  const colors = [
    '#00D9FF', // Cyan
    '#D946EF', // Purple
    '#EC4899', // Pink
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#3B82F6', // Blue
  ];

  const NODE_WIDTH = 230;
  const NODE_HEIGHT = 74;
  const HORIZONTAL_GAP = 38;
  const VERTICAL_GAP = 118;
  const PADDING = 80;

  const buildLayout = (node: TreeNode, depth = 0): LayoutNode => {
    const children = node.children.map(child => buildLayout(child, depth + 1));
    const childrenWidth = children.reduce((sum, child) => sum + child.subtreeWidth, 0);
    const gapsWidth = Math.max(children.length - 1, 0) * HORIZONTAL_GAP;
    const subtreeWidth = Math.max(NODE_WIDTH, childrenWidth + gapsWidth);

    return {
      ...node,
      x: 0,
      y: PADDING + depth * VERTICAL_GAP,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      subtreeWidth,
      children,
    };
  };

  const assignPositions = (node: LayoutNode, left: number): LayoutNode => {
    const x = left + node.subtreeWidth / 2;
    let childLeft = left;

    const children = node.children.map(child => {
      const positionedChild = assignPositions(child, childLeft);
      childLeft += child.subtreeWidth + HORIZONTAL_GAP;
      return positionedChild;
    });

    return {
      ...node,
      x,
      children,
    };
  };

  const getMaxDepth = (node: TreeNode): number => {
    if (node.children.length === 0) return node.level;
    return Math.max(node.level, ...node.children.map(getMaxDepth));
  };

  const layout = tree
    ? assignPositions(buildLayout(tree), PADDING)
    : null;

  const svgWidth = layout ? layout.subtreeWidth + PADDING * 2 : 900;
  const svgHeight = tree ? PADDING * 2 + (getMaxDepth(tree) + 1) * VERTICAL_GAP : 600;

  const renderLinks = (node: LayoutNode): React.ReactNode[] => {
    return node.children.flatMap(child => {
      const color = colors[Math.max(node.level - 1, 0) % colors.length];
      const startX = node.x;
      const startY = node.y + node.height / 2;
      const endX = child.x;
      const endY = child.y - child.height / 2;
      const midY = startY + (endY - startY) / 2;

      return [
        <path
          key={`link-${node.content}-${child.content}-${child.x}-${child.y}`}
          d={`M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
        />,
        ...renderLinks(child),
      ];
    });
  };

  const renderNodes = (node: LayoutNode): React.ReactNode[] => {
    const color = colors[Math.max(node.level - 1, 0) % colors.length];
    const isRootNode = node.level <= 1;

    return [
      <g key={`node-${node.content}-${node.x}-${node.y}`}>
        <rect
          x={node.x - node.width / 2}
          y={node.y - node.height / 2}
          width={node.width}
          height={node.height}
          rx="14"
          fill={isRootNode ? '#020617' : '#111827'}
          stroke={color}
          strokeWidth={isRootNode ? 3 : 2}
          opacity="0.96"
        />
        <rect
          x={node.x - node.width / 2}
          y={node.y - node.height / 2}
          width="7"
          height={node.height}
          rx="3.5"
          fill={color}
        />
        <foreignObject
          x={node.x - node.width / 2 + 14}
          y={node.y - node.height / 2 + 10}
          width={node.width - 28}
          height={node.height - 20}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className="h-full flex items-center justify-center text-center text-white font-semibold leading-snug"
            style={{
              fontSize: isRootNode ? 15 : 13,
              overflowWrap: 'anywhere',
            }}
          >
            {node.content}
          </div>
        </foreignObject>
      </g>,
      ...node.children.flatMap(renderNodes),
    ];
  };

  // ============================================================================
  // RENDER - EMPTY STATE
  // ============================================================================

  if (!markdown && !isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center rounded-2xl glass">
        <div className="text-6xl mb-4">🧠</div>
        <h3 className="text-2xl font-bold mb-2">Chưa có sơ đồ</h3>
        <p className="text-gray-400 max-w-xs">
          Hãy nhập text ở bên trái và bấm Tạo Sơ đồ để bắt đầu
        </p>
      </div>
    );
  }

  // ============================================================================
  // RENDER - MAIN
  // ============================================================================

  return (
    <div className="h-full flex flex-col rounded-2xl glass overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 p-4 border-b border-slate-700 bg-slate-900/50">
        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg hover:bg-slate-700 transition-smooth"
            title="Thu nhỏ (Zoom out)"
          >
            <ZoomOut className="w-5 h-5" />
          </button>

          <span className="text-sm font-mono text-gray-400 min-w-12 text-center">
            {(zoomLevel * 100).toFixed(0)}%
          </span>

          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg hover:bg-slate-700 transition-smooth"
            title="Phóng to (Zoom in)"
          >
            <ZoomIn className="w-5 h-5" />
          </button>

          {/* Separator */}
          <div className="w-px h-6 bg-slate-700 mx-1" />

          {/* Fit Screen */}
          <button
            onClick={handleFitScreen}
            className="p-2 rounded-lg hover:bg-slate-700 transition-smooth flex items-center gap-2"
            title="Căn vừa màn hình"
          >
            <Maximize2 className="w-4 h-4" />
            <span className="text-sm hidden sm:inline">Fit</span>
          </button>
        </div>

        {/* Export & Copy Controls */}
        <div className="flex items-center gap-2">
          {/* Copy Markdown */}
          <button
            onClick={handleCopyMarkdown}
            className="p-2 rounded-lg hover:bg-slate-700 transition-smooth"
            title="Copy Markdown"
          >
            <Copy className="w-5 h-5" />
          </button>

          {/* Export PNG */}
          <button
            onClick={handleExportPNG}
            className="p-2 rounded-lg hover:bg-slate-700 transition-smooth"
            title="Tải xuống PNG"
          >
            <Download className="w-5 h-5" />
          </button>

          {/* Export SVG */}
          <button
            onClick={handleExportSVG}
            className="p-2 rounded-lg hover:bg-slate-700 transition-smooth"
            title="Tải xuống SVG"
          >
            <FileDown className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Canvas Container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className={`flex-1 overflow-hidden relative ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.5) 0%, rgba(30, 41, 59, 0.5) 100%)',
        }}
      >
        {layout && (
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoomLevel})`,
              transformOrigin: '0 0',
              transition: isPanning ? 'none' : 'transform 0.3s ease',
            }}
          >
            <defs>
              <filter id="node-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000000" floodOpacity="0.28" />
              </filter>
            </defs>
            <g filter="url(#node-shadow)">
              {renderLinks(layout)}
              {renderNodes(layout)}
            </g>
          </svg>
        )}
      </div>

      {/* Status Info */}
      <div className="px-4 py-2 text-xs text-gray-500 border-t border-slate-700 bg-slate-900/50 flex items-center justify-between">
        <span>💡 Kéo để di chuyển, Scroll để zoom</span>
        <span>Sơ đồ tương tác • Nhấp để tương tác</span>
      </div>
    </div>
  );
}
