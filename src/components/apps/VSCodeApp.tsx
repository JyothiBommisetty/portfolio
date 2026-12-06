import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  GitBranch,
  Search,
  Files,
  Layers,
} from 'lucide-react';

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  language?: string;
  content?: string;
  children?: FileItem[];
  githubUrl?: string;
}

const WORKSPACE_FILES: FileItem[] = [
  {
    id: 'smritilens',
    name: 'smritilens',
    type: 'folder',
    children: [
      {
        id: 'smriti-readme',
        name: 'README.md',
        type: 'file',
        language: 'markdown',
        githubUrl: 'https://github.com/JyothiBommisetty/SmritiLens',
        content: `# SmritiLens — Cognitive Assistive Vision System

SmritiLens is an AI-powered assistive perception system designed to index visual memories in real-time.

## Key Features
* Real-time semantic tagging of visual objects and text in camera stream
* Local vector storage for low-latency visual memory recall
* Natural language querying: "Where did I put my keys?" or "Who did I speak with yesterday?"
* Privacy-first edge processing pipeline

## Architecture
\`\`\`
Camera Feed -> Frame Extractor -> Edge Vision Transformer -> Vector Store (Chroma) -> Local Query Agent
\`\`\`
`,
      },
      {
        id: 'smriti-app',
        name: 'assistive_vision.py',
        type: 'file',
        language: 'python',
        githubUrl: 'https://github.com/JyothiBommisetty/SmritiLens',
        content: `import cv2
import numpy as np

class SmritiVisionEngine:
    def __init__(self, confidence_threshold=0.82):
        self.conf = confidence_threshold
        print("[+] SmritiLens Vision Engine initialized.")

    def process_frame(self, frame):
        # Resize and normalize camera input
        h, w, _ = frame.shape
        blob = cv2.resize(frame, (640, 640))
        # Extract features and contextual bounding boxes
        return {"status": "indexed", "features": len(blob)}
`,
      },
    ],
  },
  {
    id: 'cyber-threat',
    name: 'cyber-threat-dashboard',
    type: 'folder',
    children: [
      {
        id: 'threat-readme',
        name: 'README.md',
        type: 'file',
        language: 'markdown',
        githubUrl: 'https://github.com/JyothiBommisetty/Cyber-Threat-Detection-Dashboard',
        content: `# Cyber-Threat Detection Dashboard

A high-performance security telemetry monitor tracking live packet streams and anomalous traffic spikes.

## Highlights
* Packet sniffing and protocol dissection using raw sockets
* Anomaly scoring algorithm against baseline historical traffic
* Live alerts for SYN floods, ARP spoofing, and port scanning
* Interactive telemetry frontend with reactive visual charts
`,
      },
      {
        id: 'threat-monitor',
        name: 'packet_monitor.py',
        type: 'file',
        language: 'python',
        githubUrl: 'https://github.com/JyothiBommisetty/Cyber-Threat-Detection-Dashboard',
        content: `import socket
import struct

def listen_raw_packets(interface="eth0"):
    sock = socket.socket(socket.AF_PACKET, socket.SOCK_RAW, socket.ntohs(0x0003))
    print(f"[*] Sniffing security packets on {interface}...")
    while True:
        raw_data, addr = sock.recvfrom(65535)
        dest_mac, src_mac, eth_proto = struct.unpack('! 6s 6s H', raw_data[:14])
        # Anomaly verification logic here
`,
      },
    ],
  },
  {
    id: 'pqc-toolkit',
    name: 'pqc-hybrid-toolkit',
    type: 'folder',
    children: [
      {
        id: 'pqc-readme',
        name: 'README.md',
        type: 'file',
        language: 'markdown',
        githubUrl: 'https://github.com/JyothiBommisetty/Automated-Hybrid-Migration-Toolkit-PQC',
        content: `# Automated Hybrid Migration Toolkit (PQC)

Transitioning production systems from classical ciphers (RSA/ECDSA) to NIST Post-Quantum Cryptography standards.

## Supported Schemes
* ML-KEM (Kyber) for post-quantum key encapsulation
* ML-DSA (Dilithium) for quantum-resistant digital signatures
* Hybrid KEM combiners (X25519 + Kyber768)
`,
      },
      {
        id: 'pqc-cpp',
        name: 'hybrid_kem.cpp',
        type: 'file',
        language: 'cpp',
        githubUrl: 'https://github.com/JyothiBommisetty/Automated-Hybrid-Migration-Toolkit-PQC',
        content: `#include <iostream>
#include <vector>

// Hybrid KEM: Combines X25519 with ML-KEM-768
struct HybridSharedSecret {
    std::vector<uint8_t> classical_secret;
    std::vector<uint8_t> pqc_secret;
};

void derive_hybrid_session_key(const HybridSharedSecret& secrets) {
    std::cout << "[+] Mixing classical + PQC secrets with HKDF-SHA384..." << std::endl;
}
`,
      },
    ],
  },
  {
    id: 'quantum-clustering',
    name: 'quantum-cell-clustering',
    type: 'folder',
    children: [
      {
        id: 'qc-readme',
        name: 'README.md',
        type: 'file',
        language: 'markdown',
        githubUrl: 'https://github.com/JyothiBommisetty/Quantum-Inspired-Optimization-Single-Cell',
        content: `# Quantum-Inspired Optimization for Single-Cell Clustering

Leverages simulated quantum annealing to discover elusive cell clusters in noisy scRNA-seq genomics data.
`,
      },
    ],
  },
  {
    id: 'linux-folder',
    name: 'linux-contributions',
    type: 'folder',
    children: [
      {
        id: 'lkml-patch',
        name: 'lkml-patch.patch',
        type: 'file',
        language: 'diff',
        githubUrl: 'https://lore.kernel.org/all/CAOCJsgwxy9tYUuaP1jjjo=BfiqG-iGfTgL=E3530Oz01MX6jcA@mail.gmail.com/?utm_source=chatgpt.com',
        content: `From: Jyothi <jyothi.b09052007@gmail.com>
Subject: [PATCH] subsystem: kernel mailing list contribution
Date: 2024

Submitted to LKML:
Reference thread: lore.kernel.org/all/CAOCJsgwxy9tYUuaP1jjjo=BfiqG-iGfTgL=E3530Oz01MX6jcA@mail.gmail.com

---
+// Clean kernel subsystem patch logic & verification
`,
      },
    ],
  },
  {
    id: 'about-file',
    name: 'about.md',
    type: 'file',
    language: 'markdown',
    content: `# Jyothi — Profile

* Role: Software & Linux Developer | Aspiring Security Engineer
* University: Siddhartha Academy of Higher Education (B.Tech CSE '28)
* CGPA: 8.54 / 10
* Primary Interests: Linux Kernel, Cryptography, Distributed Systems, Network Security
`,
  },
  {
    id: 'skills-file',
    name: 'skills.json',
    type: 'file',
    language: 'json',
    content: JSON.stringify(PORTFOLIO_DATA.skills, null, 2),
  },
  {
    id: 'achievements-file',
    name: 'achievements.md',
    type: 'file',
    language: 'markdown',
    content: `# Recognitions & Achievements

* Cisco Networking Academy: Network Architecture & Defense
* NPTEL Academic Excellence: Core Computer Science
* AICTE Innovation Programs: National Technical Initiatives
* WISER Quantum Computing Cohort: Quantum Algorithms & Security
`,
  },
];

export const VSCodeApp: React.FC = () => {
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    smritilens: true,
    'cyber-threat': false,
    'pqc-toolkit': false,
    'linux-folder': false,
  });

  const [activeFile, setActiveFile] = useState<FileItem>(
    WORKSPACE_FILES[0].children![0]
  );
  const [openTabs, setOpenTabs] = useState<FileItem[]>([
    WORKSPACE_FILES[0].children![0],
  ]);

  const toggleFolder = (folderId: string) => {
    setOpenFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const handleSelectFile = (file: FileItem) => {
    if (!openTabs.find((t) => t.id === file.id)) {
      setOpenTabs((prev) => [...prev, file]);
    }
    setActiveFile(file);
  };

  const closeTab = (e: React.MouseEvent, fileId: string) => {
    e.stopPropagation();
    const remaining = openTabs.filter((t) => t.id !== fileId);
    setOpenTabs(remaining);
    if (activeFile.id === fileId && remaining.length > 0) {
      setActiveFile(remaining[remaining.length - 1]);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e1e] text-[#cccccc] font-sans text-xs overflow-hidden select-none">
      {/* Top VS Code Path Bar */}
      <div className="h-7 bg-[#252526] border-b border-[#333333] px-3 flex items-center justify-between text-[11px] text-[#969696]">
        <div className="flex items-center gap-1 font-mono">
          <span className="text-pink-400 font-bold">~</span>
          <span>/</span>
          <span>portfolio</span>
          <span>/</span>
          <span className="text-pink-300 font-semibold">{PORTFOLIO_DATA.personal.workspaceName}</span>
          <span>/</span>
          <span className="text-white font-medium">{activeFile?.name || 'README.md'}</span>
        </div>

        {activeFile?.githubUrl && (
          <a
            href={activeFile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#333333] hover:bg-[#444444] text-[#e1e1e1] transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3 h-3 text-pink-400" />
            Open on GitHub
          </a>
        )}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Activity Bar */}
        <div className="w-12 bg-[#2d2d2d] border-r border-[#333333] flex flex-col items-center py-2 gap-4 text-[#858585]">
          <button className="text-white p-1 rounded hover:bg-[#37373d]" title="Explorer">
            <Files className="w-5 h-5 text-pink-400" />
          </button>
          <button className="p-1 rounded hover:bg-[#37373d]" title="Search">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-1 rounded hover:bg-[#37373d]" title="Source Control">
            <GitBranch className="w-5 h-5" />
          </button>
          <button className="p-1 rounded hover:bg-[#37373d]" title="Extensions">
            <Layers className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Explorer */}
        <div className="w-56 bg-[#252526] border-r border-[#333333] flex flex-col overflow-y-auto">
          <div className="p-2 text-[10px] font-bold uppercase tracking-wider text-[#bbbbbb] flex items-center justify-between">
            <span>Explorer</span>
            <span className="text-pink-400 font-mono text-[9px] bg-pink-950/60 px-1 py-0.5 rounded">
              GIT: main
            </span>
          </div>

          <div className="text-[11px] font-semibold text-[#c5c5c5] px-2 py-1 flex items-center gap-1">
            <ChevronDown className="w-3.5 h-3.5 text-pink-400" />
            <span className="truncate">{PORTFOLIO_DATA.personal.workspaceName}</span>
          </div>

          {/* Tree view */}
          <div className="space-y-0.5 px-1 pb-4">
            {WORKSPACE_FILES.map((item) => {
              if (item.type === 'folder') {
                const isOpen = openFolders[item.id];
                return (
                  <div key={item.id} className="text-[11px]">
                    <button
                      onClick={() => toggleFolder(item.id)}
                      className="w-full flex items-center gap-1.5 px-2 py-1 rounded hover:bg-[#2a2d2e] text-[#cccccc] cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-3 h-3 text-pink-400" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-[#858585]" />
                      )}
                      {isOpen ? (
                        <FolderOpen className="w-3.5 h-3.5 text-pink-300" />
                      ) : (
                        <Folder className="w-3.5 h-3.5 text-pink-300" />
                      )}
                      <span className="truncate">{item.name}</span>
                    </button>

                    {isOpen && item.children && (
                      <div className="pl-5 space-y-0.5">
                        {item.children.map((child) => (
                          <button
                            key={child.id}
                            onClick={() => handleSelectFile(child)}
                            className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-left cursor-pointer transition-colors
                              ${activeFile?.id === child.id
                                ? 'bg-[#37373d] text-white font-semibold'
                                : 'text-[#a6a6a6] hover:bg-[#2a2d2e] hover:text-[#cccccc]'
                              }
                            `}
                          >
                            <FileCode className="w-3.5 h-3.5 text-pink-400" />
                            <span className="truncate">{child.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectFile(item)}
                  className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-left cursor-pointer transition-colors
                    ${activeFile?.id === item.id
                      ? 'bg-[#37373d] text-white font-semibold'
                      : 'text-[#a6a6a6] hover:bg-[#2a2d2e] hover:text-[#cccccc]'
                    }
                  `}
                >
                  <FileText className="w-3.5 h-3.5 text-pink-400" />
                  <span className="truncate">{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e] overflow-hidden">
          {/* Tabs bar */}
          <div className="h-9 bg-[#252526] flex items-center overflow-x-auto border-b border-[#333333]">
            {openTabs.map((tab) => (
              <div
                key={tab.id}
                onClick={() => setActiveFile(tab)}
                className={`h-full px-3 flex items-center gap-2 border-r border-[#333333] cursor-pointer text-xs font-mono transition-colors
                  ${activeFile?.id === tab.id
                    ? 'bg-[#1e1e1e] text-white border-t-2 border-t-pink-500 font-semibold'
                    : 'bg-[#2d2d2d] text-[#969696] hover:bg-[#282828]'
                  }
                `}
              >
                <FileCode className="w-3 h-3 text-pink-400" />
                <span>{tab.name}</span>
                <button
                  onClick={(e) => closeTab(e, tab.id)}
                  className="w-4 h-4 rounded hover:bg-[#444444] text-[#858585] hover:text-white flex items-center justify-center text-[10px]"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Code Viewer */}
          <div className="flex-1 p-4 font-mono text-xs overflow-auto leading-relaxed bg-[#1e1e1e] text-[#d4d4d4]">
            {activeFile ? (
              <pre className="whitespace-pre-wrap font-mono">
                <code>{activeFile.content}</code>
              </pre>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                Select a file from the explorer to view.
              </div>
            )}
          </div>

          {/* Status Bar */}
          <div className="h-6 bg-pink-900 text-pink-100 px-3 flex items-center justify-between text-[11px] font-mono select-none">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <GitBranch className="w-3 h-3 text-pink-300" />
                main
              </span>
              <span>0 errors, 0 warnings</span>
            </div>
            <div className="flex items-center gap-3">
              <span>UTF-8</span>
              <span>{activeFile?.language || 'plaintext'}</span>
              <span>Jyothi's Environment</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
