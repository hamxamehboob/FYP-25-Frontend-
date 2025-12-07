import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Search,
  Filter,
  Presentation,
  FileQuestion,
  ScrollText,
  BookOpen,
  ShieldCheck,
  Trash2,
  ChevronDown,
  TrendingUp,
  FileText
} from 'lucide-react';

interface HistoryItem {
  _id: string;
  activityType: 'ppt' | 'quiz' | 'assignment' | 'grading' | 'plagiarism' | 'validation';
  title: string;
  description?: string;
  data: any;
  metadata?: {
    subject?: string;
    gradeLevel?: string;
    difficulty?: string;
    questionCount?: number;
    score?: number;
    status?: string;
  };
  createdAt: string;
}

interface HistoryStats {
  total: number;
  byType: {
    [key: string]: {
      count: number;
      lastActivity: string;
    };
  };
}

const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [stats, setStats] = useState<HistoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const API_BASE_URL = 'http://localhost:5000/api';

  const activityIcons: { [key: string]: any } = {
    ppt: Presentation,
    quiz: FileQuestion,
    assignment: ScrollText,
    grading: BookOpen,
    plagiarism: Search,
    validation: ShieldCheck
  };

  const activityColors: { [key: string]: string } = {
    ppt: 'from-purple-500 to-indigo-600',
    quiz: 'from-blue-500 to-cyan-600',
    assignment: 'from-emerald-500 to-teal-600',
    grading: 'from-green-500 to-emerald-600',
    plagiarism: 'from-amber-500 to-orange-600',
    validation: 'from-rose-500 to-pink-600'
  };

  const activityNames: { [key: string]: string } = {
    ppt: 'PPT Generation',
    quiz: 'Quiz Generation',
    assignment: 'Assignment',
    grading: 'Auto Grading',
    plagiarism: 'Plagiarism Check',
    validation: 'Validation'
  };

  useEffect(() => {
    fetchHistory();
    fetchStats();
  }, [filterType, page]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth:token');
      
      if (!token) {
        console.error('No auth token found');
        setLoading(false);
        return;
      }

      const queryParams = new URLSearchParams({
        activityType: filterType,
        page: page.toString(),
        limit: '20'
      });

      console.log('Fetching history:', `${API_BASE_URL}/history?${queryParams}`);

      const response = await fetch(`${API_BASE_URL}/history?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('History response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('History data received:', data);
        setHistory(data.history);
        setTotalPages(data.pagination.pages);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to fetch history:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('auth:token');
      
      if (!token) {
        console.error('No auth token found for stats');
        return;
      }

      console.log('Fetching history stats');

      const response = await fetch(`${API_BASE_URL}/history/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Stats response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Stats data received:', data);
        setStats(data.stats);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to fetch stats:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const deleteHistoryItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this history item?')) {
      return;
    }

    try {
      const token = localStorage.getItem('auth:token');
      const response = await fetch(`${API_BASE_URL}/history/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setHistory(history.filter(item => item._id !== id));
        fetchStats();
      }
    } catch (error) {
      console.error('Error deleting history item:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    
    // Reset time to midnight for accurate day comparison
    const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const diffTime = nowDay.getTime() - dateDay.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const filteredHistory = history.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderItemDetails = (item: HistoryItem) => {
    const details: { label: string; value: any }[] = [];

    if (item.metadata?.subject) details.push({ label: 'Subject', value: item.metadata.subject });
    if (item.metadata?.gradeLevel) details.push({ label: 'Grade Level', value: item.metadata.gradeLevel });
    if (item.metadata?.difficulty) details.push({ label: 'Difficulty', value: item.metadata.difficulty });
    if (item.metadata?.questionCount) details.push({ label: 'Questions', value: item.metadata.questionCount });
    if (item.metadata?.score !== undefined) details.push({ label: 'Score', value: `${item.metadata.score}/100` });
    if (item.metadata?.status) details.push({ label: 'Status', value: item.metadata.status });

    return details;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Activity History</h1>
        <p className="text-gray-600">View and manage your past activities</p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <>
          {/* Total Activities Card - Full Width */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg shadow-lg p-6 mb-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-100 mb-1">Total Activities</p>
                <p className="text-4xl font-bold">{stats.total}</p>
                <p className="text-sm text-purple-100 mt-1">All-time generated content</p>
              </div>
              <TrendingUp className="text-white opacity-80" size={48} />
            </div>
          </motion.div>

          {/* Activity Type Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {Object.entries(activityNames).map(([key, name], idx) => {
              const count = stats.byType[key]?.count || 0;
              const Icon = activityIcons[key];
              const lastActivity = stats.byType[key]?.lastActivity;
              
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow cursor-pointer border-l-4 ${
                    count > 0 ? 'border-l-4' : 'border-gray-200'
                  }`}
                  style={{
                    borderLeftColor: count > 0 ? activityColors[key].split(' ')[1].replace('to-', '').replace('-500', '').replace('-600', '') : undefined
                  }}
                  onClick={() => {
                    if (count > 0) {
                      setFilterType(key);
                      setPage(1);
                    }
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className={`p-2 rounded-lg inline-block mb-3 bg-gradient-to-r ${activityColors[key]}`}>
                        <Icon className="text-white" size={20} />
                      </div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{name}</p>
                      <p className="text-3xl font-bold text-gray-800">{count}</p>
                      {lastActivity && count > 0 && (
                        <p className="text-xs text-gray-400 mt-1">
                          Last: {formatDate(lastActivity)}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none"
            >
              <option value="all">All Activities</option>
              <option value="ppt">PPT Generation</option>
              <option value="quiz">Quiz Generation</option>
              <option value="assignment">Assignments</option>
              <option value="grading">Auto Grading</option>
              <option value="plagiarism">Plagiarism Check</option>
              <option value="validation">Validation</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Loading history...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No History Found</h3>
            <p className="text-gray-600">
              {searchTerm
                ? 'No activities match your search.'
                : 'Start using the tools to build your activity history.'}
            </p>
          </div>
        ) : (
          filteredHistory.map((item, index) => {
            const Icon = activityIcons[item.activityType];
            const isExpanded = expandedItem === item._id;

            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className={`p-3 rounded-lg bg-gradient-to-r ${activityColors[item.activityType]}`}>
                        <Icon className="text-white" size={24} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            {activityNames[item.activityType]}
                          </span>
                          <span className="text-gray-300">•</span>
                          <div className="flex items-center text-xs text-gray-500">
                            <Clock size={14} className="mr-1" />
                            {formatDate(item.createdAt)}
                          </div>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-800 mb-1 truncate">
                          {item.title}
                        </h3>

                        {item.description && (
                          <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                        )}

                        {!isExpanded && renderItemDetails(item).length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {renderItemDetails(item).slice(0, 3).map((detail, idx) => (
                              <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                                {detail.label}: {detail.value}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => setExpandedItem(isExpanded ? null : item._id)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title={isExpanded ? 'Collapse' : 'Expand'}
                      >
                        <ChevronDown
                          size={20}
                          className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                      <button
                        onClick={() => deleteHistoryItem(item._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 pt-4 border-t border-gray-200"
                    >
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Details</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {renderItemDetails(item).map((detail, idx) => (
                          <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-xs text-gray-500 mb-1">{detail.label}</p>
                            <p className="text-sm font-medium text-gray-800">{detail.value}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4">
                        <p className="text-xs text-gray-500 mb-2">Full Date</p>
                        <p className="text-sm text-gray-700">
                          {new Date(item.createdAt).toLocaleString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex justify-center items-center space-x-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
          >
            Previous
          </button>
          <span className="text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default History;
