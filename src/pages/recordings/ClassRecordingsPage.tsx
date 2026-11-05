import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { recordingService } from '../../services/recordingService';
import { VideoRecording, LanguageCode } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { 
  Video, 
  Play, 
  Clock, 
  User, 
  Languages, 
  Filter, 
  Calendar,
  Sparkles
} from 'lucide-react';

export const ClassRecordingsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [recordings, setRecordings] = useState<VideoRecording[]>([]);
  const [activeRecording, setActiveRecording] = useState<VideoRecording | null>(null);
  const [selectedLang, setSelectedLang] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const langFilter = selectedLang === 'all' ? undefined : (selectedLang as LanguageCode);
        const data = await recordingService.getRecordings({ language: langFilter });
        setRecordings(data);
        if (!activeRecording && data.length > 0) {
          // If query parameter topicId exists, pick that recording
          const reqTopicId = searchParams.get('topicId');
          const matched = reqTopicId ? data.find((r) => r.topicId === reqTopicId) : null;
          setActiveRecording(matched || data[0]);
        }
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [selectedLang, searchParams]);

  if (isLoading && recordings.length === 0) {
    return <Spinner size="lg" text="Loading Video Recordings Archive..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-[#D92332]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#20242B] tracking-tight">
              Topic Class Recordings & Language Archives
            </h1>
          </div>
          <p className="text-xs text-[#737B88] mt-1 max-w-2xl leading-relaxed">
            Revisit faculty lectures, live whiteboarding sessions, and problem-solving breakdowns. 
            Filter by language: English, Andhra Telugu or Chennai Tamil.
          </p>
        </div>

        {/* Language Filter Pills */}
        <div className="flex items-center gap-1.5 bg-[#F7F8FA] p-1.5 rounded-xl border border-gray-200 text-xs">
          {[
            { id: 'all', label: 'All Languages' },
            { id: 'en', label: 'English' },
            { id: 'te', label: 'తెలుగు (Telugu)' },
            { id: 'ta', label: 'தமிழ் (Tamil)' },
          ].map((l) => (
            <button
              key={l.id}
              onClick={() => setSelectedLang(l.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                selectedLang === l.id
                  ? 'bg-[#D92332] text-white shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Video Player & Playlist Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Player (Col 8) */}
        <div className="lg:col-span-8 space-y-4">
          {activeRecording ? (
            <Card className="p-0 overflow-hidden border border-gray-200">
              {/* HTML5 Video Player */}
              <div className="relative aspect-video bg-black flex items-center justify-center">
                <video
                  key={activeRecording.id}
                  controls
                  className="w-full h-full object-contain"
                  poster={activeRecording.thumbnail}
                >
                  <source src={activeRecording.videoUrl} type="video/mp4" />
                  Your browser does not support HTML5 video streaming.
                </video>
              </div>

              {/* Video Meta Info */}
              <div className="p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#D92332] bg-red-50 px-2.5 py-0.5 rounded-full border border-red-100">
                    {activeRecording.moduleTitle}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Recorded on {new Date(activeRecording.recordedDate).toLocaleDateString()}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#20242B]">
                  {activeRecording.topicTitle}
                </h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#737B88] pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-red-100 text-[#D92332] flex items-center justify-center font-bold text-[10px]">
                      {activeRecording.trainerName[0]}
                    </div>
                    <div>
                      <span className="font-bold text-[#20242B]">{activeRecording.trainerName}</span>
                      <span className="text-[11px] text-gray-400 block">{activeRecording.trainerDesignation}</span>
                    </div>
                  </div>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {activeRecording.duration}
                  </span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1">
                    <Languages className="w-3.5 h-3.5 text-gray-400" />
                    Language: <strong className="text-[#20242B] uppercase">{activeRecording.language}</strong>
                  </span>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center text-xs text-gray-500">
              No video recording selected.
            </Card>
          )}
        </div>

        {/* Playlist (Col 4) */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#20242B]">
            Available Class Recordings ({recordings.length})
          </h3>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {recordings.map((rec) => {
              const isSelected = activeRecording?.id === rec.id;
              return (
                <button
                  key={rec.id}
                  onClick={() => setActiveRecording(rec)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-[#D92332] bg-red-50/60 shadow-2xs'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                    <img
                      src={rec.thumbnail}
                      alt={rec.topicTitle}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <Play className="w-4 h-4 text-white fill-white" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className={`text-xs font-bold truncate ${isSelected ? 'text-[#D92332]' : 'text-[#20242B]'}`}>
                      {rec.topicTitle}
                    </p>
                    <p className="text-[10px] text-[#737B88] truncate">{rec.trainerName}</p>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                      <span>{rec.duration}</span>
                      <span>&bull;</span>
                      <span className="uppercase font-semibold text-gray-500">{rec.language}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
