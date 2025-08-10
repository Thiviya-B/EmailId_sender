import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import toast from 'react-hot-toast';
import { 
  CloudArrowUpIcon, 
  DocumentIcon,
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import api from '../services/api';

const ACCEPTED_FILE_TYPES = {
  'audio/mp3': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/m4a': ['.m4a'],
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
};

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

export default function MeetingUpload() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [meetingDetails, setMeetingDetails] = useState({
    title: '',
    description: '',
    participants: ''
  });
  const [uploadProgress, setUploadProgress] = useState({});

  const uploadMutation = useMutation(api.uploadMeetingFile, {
    onSuccess: (data) => {
      toast.success('Meeting uploaded successfully!');
      navigate(`/meetings/${data.meetingId}`);
    },
    onError: (error) => {
      toast.error('Upload failed: ' + (error.response?.data?.message || error.message));
    }
  });

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    // Handle rejected files
    rejectedFiles.forEach(({ file, errors }) => {
      errors.forEach((error) => {
        if (error.code === 'file-too-large') {
          toast.error(`File ${file.name} is too large. Maximum size is 100MB.`);
        } else if (error.code === 'file-invalid-type') {
          toast.error(`File ${file.name} is not supported. Please upload audio or video files.`);
        } else {
          toast.error(`Error with file ${file.name}: ${error.message}`);
        }
      });
    });

    // Handle accepted files
    const newFiles = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0,
      status: 'ready' // ready, uploading, success, error
    }));

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false
  });

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select a file to upload');
      return;
    }

    if (!meetingDetails.title.trim()) {
      toast.error('Please enter a meeting title');
      return;
    }

    const formData = new FormData();
    const file = files[0];
    
    formData.append('audio', file.file);
    formData.append('title', meetingDetails.title);
    formData.append('description', meetingDetails.description);
    formData.append('participants', meetingDetails.participants);

    // Update file status
    setFiles(prev => prev.map(f => 
      f.id === file.id ? { ...f, status: 'uploading' } : f
    ));

    try {
      await uploadMutation.mutateAsync(formData);
    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.id === file.id ? { ...f, status: 'error' } : f
      ));
    }
  };

  const getFileIcon = (file) => {
    if (file.type.startsWith('audio/')) return '🎵';
    if (file.type.startsWith('video/')) return '🎬';
    return '📄';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Upload Meeting Recording</h2>
          <p className="mt-1 text-sm text-gray-600">
            Upload your meeting audio or video file to automatically generate transcripts and action items
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Meeting Details Form */}
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Meeting Title *
              </label>
              <input
                type="text"
                id="title"
                value={meetingDetails.title}
                onChange={(e) => setMeetingDetails(prev => ({ ...prev, title: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., Weekly Team Standup - March 15, 2024"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                value={meetingDetails.description}
                onChange={(e) => setMeetingDetails(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="Brief description of the meeting agenda or purpose"
              />
            </div>

            <div>
              <label htmlFor="participants" className="block text-sm font-medium text-gray-700">
                Participants
              </label>
              <input
                type="text"
                id="participants"
                value={meetingDetails.participants}
                onChange={(e) => setMeetingDetails(prev => ({ ...prev, participants: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., John Doe, Jane Smith, Mike Johnson"
              />
            </div>
          </div>

          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Recording *
            </label>
            
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragActive 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input {...getInputProps()} />
              <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                {isDragActive ? (
                  'Drop your file here...'
                ) : (
                  <>
                    <span className="font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                      Click to upload
                    </span>{' '}
                    or drag and drop
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Supports MP3, WAV, M4A, MP4, MOV up to 100MB
              </p>
            </div>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Selected Files</h4>
              {files.map((fileWrapper) => (
                <div key={fileWrapper.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getFileIcon(fileWrapper.file)}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{fileWrapper.file.name}</p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(fileWrapper.file.size)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {fileWrapper.status === 'uploading' && (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-xs text-gray-500">Uploading...</span>
                      </div>
                    )}
                    
                    {fileWrapper.status === 'success' && (
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    )}
                    
                    {fileWrapper.status === 'error' && (
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                    )}
                    
                    {fileWrapper.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => removeFile(fileWrapper.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upload Button */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/meetings')}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            
            <button
              type="button"
              onClick={handleUpload}
              disabled={files.length === 0 || !meetingDetails.title.trim() || uploadMutation.isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {uploadMutation.isLoading ? 'Uploading...' : 'Upload & Process'}
            </button>
          </div>
        </div>
      </div>

      {/* Processing Info */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800">What happens next?</h3>
        <ul className="mt-2 text-sm text-blue-700 space-y-1">
          <li>• Your audio file will be transcribed using AI</li>
          <li>• Key discussion points will be identified and summarized</li>
          <li>• Action items will be automatically extracted and categorized</li>
          <li>• You'll be notified when processing is complete</li>
        </ul>
      </div>
    </div>
  );
}