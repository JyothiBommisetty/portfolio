import React, { useState } from 'react';
import { Check, FileText, Film, FolderOpen, Image as ImageIcon, Music, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface FileSortPuzzleProps {
  alreadySolved: boolean;
  onSolve: () => void;
  onClose: () => void;
}

type FolderKind = 'pictures' | 'videos' | 'audio' | 'documents';

interface ArchiveFile {
  id: string;
  name: string;
  ext: string;
  folder: FolderKind;
}

const FILES: ArchiveFile[] = [
  { id: 'f1', name: 'Lab_Photo', ext: '.JPG', folder: 'pictures' },
  { id: 'f2', name: 'Robot_Demo', ext: '.MP4', folder: 'videos' },
  { id: 'f3', name: 'Byte_Chime', ext: '.MP3', folder: 'audio' },
  { id: 'f4', name: 'Room_Notes', ext: '.PDF', folder: 'documents' },
  { id: 'f5', name: 'Cat_Sketch', ext: '.PNG', folder: 'pictures' },
  { id: 'f6', name: 'Network_Tour', ext: '.MOV', folder: 'videos' },
  { id: 'f7', name: 'Voice_Log', ext: '.WAV', folder: 'audio' },
  { id: 'f8', name: 'Lab_Manual', ext: '.DOC', folder: 'documents' },
];

const FOLDERS: { id: FolderKind; label: string; color: string }[] = [
  { id: 'pictures', label: 'Pictures', color: '#C98A3A' },
  { id: 'videos', label: 'Videos', color: '#B65721' },
  { id: 'audio', label: 'Audio', color: '#2E4A43' },
  { id: 'documents', label: 'Documents', color: '#5C692B' },
];

export const FileSortPuzzle: React.FC<FileSortPuzzleProps> = ({
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const [filed, setFiled] = useState<Record<string, boolean>>(() =>
    alreadySolved ? Object.fromEntries(FILES.map((f) => [f.id, true])) : {}
  );
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [message, setMessage] = useState(
    'Drag each file (or tap a file, then tap the right wooden folder) to tidy up the archive!'
  );

  const remaining = FILES.filter((f) => !filed[f.id]);
  const allDone = remaining.length === 0;

  const renderFileIcon = (folder: FolderKind) => {
    switch (folder) {
      case 'pictures':
        return <ImageIcon className="w-4 h-4" />;
      case 'videos':
        return <Film className="w-4 h-4" />;
      case 'audio':
        return <Music className="w-4 h-4" />;
      case 'documents':
        return <FileText className="w-4 h-4" />;
    }
  };

  const dropIntoFolder = (fileId: string, folder: FolderKind) => {
    const file = FILES.find((f) => f.id === fileId);
    if (!file || filed[fileId]) return;
    if (file.folder === folder) {
      soundEngine.snap();
      setFiled((prev) => ({ ...prev, [fileId]: true }));
      setSelectedFile(null);
      setMessage(`Filed ${file.name}${file.ext} neatly inside ${folder.charAt(0).toUpperCase() + folder.slice(1)}!`);
    } else {
      soundEngine.gentleError();
      setMessage(`Check the icon & ending of ${file.name}${file.ext} — it belongs in a different folder!`);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/65">
      <div className="tq-wood-board w-full max-w-3xl max-h-[92dvh] overflow-y-auto tq-scroll rounded-2xl p-4 sm:p-6 text-[#F6E3C5]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#3B2314] border border-[#C99D62] flex items-center justify-center text-[#F5B841]">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="tq-display text-lg sm:text-xl font-bold text-[#FFF4DF]">
                Organize the Media Archive
              </h2>
              <p className="text-xs text-[#E7CCA1]">
                Sort pictures, videos, audio clips, and documents into their matching folders
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle"
            className="w-10 h-10 rounded-lg tq-btn-walnut flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Unfiled items */}
        <div className="mb-4">
          <div className="text-xs font-semibold text-[#F6E3C5]/80 mb-2">
            Mixed Desk Pile ({remaining.length} left)
          </div>
          {allDone ? (
            <div className="tq-parchment rounded-xl p-4 text-center font-bold text-[#1D5330]">
              Every file has been sorted into its proper archive folder!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {remaining.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', file.id);
                    setSelectedFile(file.id);
                  }}
                  onClick={() => {
                    soundEngine.click();
                    setSelectedFile(file.id);
                  }}
                  className={`tq-parchment rounded-xl p-2.5 flex items-center gap-2 text-left cursor-grab active:cursor-grabbing transition-transform ${
                    selectedFile === file.id ? 'ring-3 ring-[#38BDF8] scale-[1.03]' : ''
                  }`}
                >
                  <span className="w-7 h-7 rounded-md bg-[#4A2E1A] text-[#F6E3C5] flex items-center justify-center shrink-0">
                    {renderFileIcon(file.folder)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{file.name}</div>
                    <div className="text-[11px] tq-mono text-[#7E4F26]">{file.ext}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 4 Archive Folders */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {FOLDERS.map((folder) => {
            const count = FILES.filter((f) => f.folder === folder.id && filed[f.id]).length;
            return (
              <button
                key={folder.id}
                type="button"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData('text/plain');
                  if (id) dropIntoFolder(id, folder.id);
                }}
                onClick={() => {
                  if (selectedFile) dropIntoFolder(selectedFile, folder.id);
                }}
                className={`rounded-xl p-3 border-2 text-center transition-transform cursor-pointer ${
                  selectedFile ? 'border-[#F5B841] hover:scale-[1.02]' : 'border-[#A87C46]'
                }`}
                style={{ background: folder.color }}
              >
                <div className="w-8 h-8 mx-auto mb-1.5 rounded-lg bg-black/25 flex items-center justify-center text-[#FFF4DF]">
                  {renderFileIcon(folder.id)}
                </div>
                <div className="font-bold text-sm text-[#FFF9EE]">{folder.label}</div>
                <div className="text-xs tq-mono text-[#FFF4DF]/85 mt-0.5">{count}/2 filed</div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="tq-parchment rounded-lg px-3 py-2 text-xs sm:text-sm font-medium flex-1">
            {message}
          </div>
          {allDone && (
            <button
              type="button"
              onClick={onSolve}
              className="tq-btn-primary px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Folders</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
