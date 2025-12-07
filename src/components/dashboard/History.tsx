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

  const activityBorderColors: { [key: string]: string } = {
    ppt: '#8b5cf6',      // purple-500
    quiz: '#3b82f6',     // blue-500
    assignment: '#10b981', // emerald-500
    grading: '#22c55e',  // green-500
    plagiarism: '#f59e0b', // amber-500
    validation: '#f43f5e'  // rose-500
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
                  className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow cursor-pointer border-l-4"
                  style={{
                    borderLeftColor: activityBorderColors[key]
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
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-purple-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Clock className="text-purple-600" size={24} />
              </div>
            </div>
            <p className="mt-6 text-gray-600 font-medium">Loading your history...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-gray-50 to-white rounded-xl shadow-sm border-2 border-dashed border-gray-300 p-16 text-center"
          >
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="text-gray-400" size={40} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">No History Found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              {searchTerm
                ? 'No activities match your search criteria. Try adjusting your filters or search terms.'
                : 'Start creating content with our AI-powered tools to see your activity history here.'}
            </p>
          </motion.div>
        ) : (
          filteredHistory.map((item, index) => {
            const Icon = activityIcons[item.activityType];
            const isExpanded = expandedItem === item._id;

            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
              >
                {/* Colored accent bar */}
                <div 
                  className="absolute top-0 left-0 w-1 h-full"
                  style={{ backgroundColor: activityBorderColors[item.activityType] }}
                />
                
                <div className="p-6 pl-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start space-x-4 flex-1 min-w-0">
                      {/* Icon with gradient background */}
                      <div className={`relative p-3 rounded-xl bg-gradient-to-br ${activityColors[item.activityType]} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="text-white" size={24} />
                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-xl transition-opacity duration-300" />
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Header with badge and timestamp */}
                        <div className="flex items-center flex-wrap gap-2 mb-2">
                          <span 
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold text-white"
                            style={{ backgroundColor: activityBorderColors[item.activityType] }}
                          >
                            {activityNames[item.activityType]}
                          </span>
                          <span className="text-gray-300 hidden sm:inline">•</span>
                          <div className="flex items-center text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md">
                            <Clock size={12} className="mr-1" />
                            {formatDate(item.createdAt)}
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors line-clamp-1">
                          {item.title}
                        </h3>

                        {/* Description */}
                        {item.description && (
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                        )}

                        {/* Metadata badges */}
                        {!isExpanded && renderItemDetails(item).length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {renderItemDetails(item).slice(0, 4).map((detail, idx) => (
                              <span 
                                key={idx} 
                                className="inline-flex items-center text-xs bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 font-medium"
                              >
                                <span className="text-gray-400 mr-1.5">{detail.label}:</span>
                                <span className="text-gray-800">{detail.value}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-start gap-1 shrink-0">
                      <button
                        onClick={() => setExpandedItem(isExpanded ? null : item._id)}
                        className="p-2.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all duration-200"
                        title={isExpanded ? 'Collapse' : 'Expand details'}
                      >
                        <ChevronDown
                          size={20}
                          className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                      <button
                        onClick={() => deleteHistoryItem(item._id)}
                        className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                        title="Delete history item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-6 pt-6 border-t-2 border-gray-100"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div 
                          className="w-1 h-5 rounded-full"
                          style={{ backgroundColor: activityBorderColors[item.activityType] }}
                        />
                        <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Complete Details</h4>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {renderItemDetails(item).map((detail, idx) => (
                          <div 
                            key={idx} 
                            className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl border border-gray-200 hover:border-purple-200 hover:shadow-md transition-all duration-200"
                          >
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{detail.label}</p>
                            <p className="text-base font-bold text-gray-900">{detail.value}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 bg-gray-50 rounded-xl p-4 border border-gray-200 flex items-center gap-3">
                        <div className="bg-white p-3 rounded-lg border border-gray-200">
                          <Clock className="text-purple-600" size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Created On</p>
                          <p className="text-sm font-medium text-gray-900">
                            {new Date(item.createdAt).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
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
