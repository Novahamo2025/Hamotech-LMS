import React from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { CodeAttempt } from '../../types';
import { History, Copy, Check } from 'lucide-react';

interface AttemptHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  attempts: CodeAttempt[];
  onRestoreCode: (code: string) => void;
}

export const AttemptHistoryModal: React.FC<AttemptHistoryModalProps> = ({
  isOpen,
  onClose,
  attempts,
  onRestoreCode,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Code Submission Attempt History"
      description="Review past executions and restore previous code drafts."
      maxWidth="lg"
    >
      <div className="space-y-3">
        {attempts.length === 0 ? (
          <p className="text-xs text-gray-500 italic py-4 text-center">
            No previous attempts recorded for this exercise yet.
          </p>
        ) : (
          attempts.map((att) => (
            <div
              key={att.id}
              className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-700">{att.timestamp}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    att.status === 'passed' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {att.status}
                </span>
              </div>
              <pre className="p-2.5 bg-[#1E1E1E] text-gray-200 rounded-lg font-mono text-[11px] overflow-x-auto max-h-32">
                {att.code}
              </pre>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onRestoreCode(att.code);
                    onClose();
                  }}
                  leftIcon={<History className="w-3.5 h-3.5" />}
                >
                  Restore This Version
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
};
