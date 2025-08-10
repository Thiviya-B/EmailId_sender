import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import {
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  ChartBarIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import api from '../services/api';

const statsColors = {
  total: 'bg-blue-500',
  processing: 'bg-yellow-500',
  completed: 'bg-green-500',
  pending: 'bg-orange-500'
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery('dashboard-stats', api.getDashboardStats);
  const { data: recentMeetings, isLoading: meetingsLoading } = useQuery('recent-meetings', api.getRecentMeetings);
  const { data: recentActionItems, isLoading: actionItemsLoading } = useQuery('recent-action-items', api.getRecentActionItems);

  const statCards = [
    {
      name: 'Total Meetings',
      value: stats?.totalMeetings || 0,
      icon: CalendarDaysIcon,
      color: statsColors.total,
      change: stats?.meetingsChange || 0,
    },
    {
      name: 'Processing',
      value: stats?.processingMeetings || 0,
      icon: ClockIcon,
      color: statsColors.processing,
      change: null,
    },
    {
      name: 'Completed',
      value: stats?.completedMeetings || 0,
      icon: CheckCircleIcon,
      color: statsColors.completed,
      change: stats?.completedChange || 0,
    },
    {
      name: 'Pending Actions',
      value: stats?.pendingActions || 0,
      icon: DocumentTextIcon,
      color: statsColors.pending,
      change: stats?.actionsChange || 0,
    },
  ];

  if (statsLoading) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6">
              <div className="h-8 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-sm p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome to Meeting Minutes Generator</h1>
            <p className="text-blue-100 mt-2">
              Automatically transcribe and summarize your meetings with AI-powered insights
            </p>
          </div>
          <Link
            to="/upload"
            className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50 transition-colors flex items-center gap-2"
          >
            <PlusIcon className="h-5 w-5" />
            Upload Meeting
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className={`${stat.color} rounded-md p-3`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  {stat.change !== null && (
                    <span className={`ml-2 text-sm font-medium ${
                      stat.change >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.change >= 0 ? '+' : ''}{stat.change}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Meetings */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Meetings</h3>
              <Link to="/meetings" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View all
              </Link>
            </div>
          </div>
          <div className="p-6">
            {meetingsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : recentMeetings?.length > 0 ? (
              <div className="space-y-4">
                {recentMeetings.slice(0, 5).map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <Link 
                        to={`/meetings/${meeting.id}`}
                        className="text-sm font-medium text-gray-900 hover:text-blue-600"
                      >
                        {meeting.title}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {format(new Date(meeting.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      meeting.status === 'completed' ? 'bg-green-100 text-green-800' :
                      meeting.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                      meeting.status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {meeting.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <CalendarDaysIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No meetings yet</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by uploading your first meeting recording.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Action Items */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Pending Action Items</h3>
              <Link to="/action-items" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View all
              </Link>
            </div>
          </div>
          <div className="p-6">
            {actionItemsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : recentActionItems?.length > 0 ? (
              <div className="space-y-4">
                {recentActionItems.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        item.priority === 'urgent' ? 'bg-red-500' :
                        item.priority === 'high' ? 'bg-orange-500' :
                        item.priority === 'medium' ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`} />
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.title}</p>
                      <div className="flex items-center mt-1 text-xs text-gray-500">
                        {item.assignee && <span>Assigned to {item.assignee}</span>}
                        {item.due_date && (
                          <span className="ml-2">
                            Due {format(new Date(item.due_date), 'MMM d')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No action items</h3>
                <p className="mt-1 text-sm text-gray-500">Action items will appear here once meetings are processed.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/upload"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <PlusIcon className="h-8 w-8 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Upload Meeting</p>
              <p className="text-sm text-gray-500">Add new recording</p>
            </div>
          </Link>
          
          <Link
            to="/action-items"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Manage Tasks</p>
              <p className="text-sm text-gray-500">Update action items</p>
            </div>
          </Link>
          
          <Link
            to="/transcripts"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <DocumentTextIcon className="h-8 w-8 text-purple-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">View Reports</p>
              <p className="text-sm text-gray-500">Browse summaries</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}