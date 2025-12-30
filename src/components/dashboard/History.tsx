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
  FileText,
  Download
} from 'lucide-react';
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';
import { saveAs } from 'file-saver';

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

  const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

  const activityIcons: { [key: string]: any } = {
    ppt: Presentation,
    quiz: FileQuestion,
    assignment: ScrollText,
    grading: BookOpen,
    plagiarism: Search,
    validation: ShieldCheck
  };

  const activityColors: { [key: string]: string } = {
    ppt: 'from-cyan-500 to-blue-600',
    quiz: 'from-blue-500 to-indigo-600',
    assignment: 'from-teal-500 to-emerald-600',
    grading: 'from-emerald-500 to-green-600',
    plagiarism: 'from-sky-500 to-blue-600',
    validation: 'from-cyan-500 to-teal-600'
  };

  const activityBorderColors: { [key: string]: string } = {
    ppt: '#06b6d4',      // cyan-500
    quiz: '#3b82f6',     // blue-500
    assignment: '#14b8a6', // teal-500
    grading: '#10b981',  // emerald-500
    plagiarism: '#0ea5e9', // sky-500
    validation: '#06b6d4'  // cyan-500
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

  const downloadHistoryItem = async (item: HistoryItem) => {
    try {
      switch (item.activityType) {
        case 'ppt':
          await downloadPPT(item);
          break;
        case 'quiz':
          await downloadQuiz(item);
          break;
        case 'assignment':
          await downloadAssignment(item);
          break;
        case 'grading':
          await downloadGrading(item);
          break;
        case 'plagiarism':
          await downloadPlagiarism(item);
          break;
        case 'validation':
          await downloadValidation(item);
          break;
        default:
          console.error('Unknown activity type:', item.activityType);
      }
    } catch (error) {
      console.error('Error downloading history item:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to download content. Please try again.';
      alert(errorMessage);
    }
  };

  const downloadPPT = async (item: HistoryItem) => {
    try {
      console.log('[History Download] ========== PPT DOWNLOAD DEBUG ==========');
      console.log('[History Download] Full history item:', JSON.stringify(item, null, 2));
      console.log('[History Download] Item title:', item.title);
      console.log('[History Download] Item.data:', item.data);
      console.log('[History Download] Item.data.id:', item.data?.id);
      console.log('[History Download] Item.data.presentationId:', item.data?.presentationId);
      console.log('[History Download] ========== END DEBUG ==========');
      
      const presentationId = item.data?.id || item.data?.presentationId;
      
      if (presentationId) {
        console.log('[History Download] Using presentation ID:', presentationId);
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ppt/presentation/${presentationId}/download`);
        console.log('[History Download] Response status:', response.status);
        
        if (response.ok) {
          const blob = await response.blob();
          console.log('[History Download] Blob size:', blob.size);
          
          if (blob.size === 0) {
            throw new Error('Downloaded file is empty');
          }
          
          const filename = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.pptx`;
          saveAs(blob, filename);
          console.log('[History Download] Download successful:', filename);
        } else if (response.status === 404) {
          console.log('[History Download] Presentation not found');
          throw new Error('Presentation file not found. It may have been deleted. Please regenerate the presentation.');
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('[History Download] Server error:', errorData);
          throw new Error(errorData.error || 'Failed to download PPT');
        }
      } else {
        console.error('[History Download] No presentation ID found in history item');
        throw new Error('Presentation ID not found in history. Please regenerate the presentation.');
      }
    } catch (error) {
      console.error('[History Download] PPT download error:', error);
      throw error;
    }
  };

  const downloadQuiz = async (item: HistoryItem) => {
    const quiz = item.data;
    if (!quiz || !quiz.questions) {
      throw new Error('Quiz data not found');
    }

    const children: any[] = [];

    // Title
    children.push(
      new Paragraph({
        text: item.title,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      })
    );

    // Metadata
    const metadata = [];
    if (item.metadata?.gradeLevel) metadata.push(item.metadata.gradeLevel);
    if (item.metadata?.difficulty) metadata.push(item.metadata.difficulty);
    if (quiz.questionType) metadata.push(quiz.questionType);
    
    if (metadata.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: metadata.join(' | '),
              size: 20
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 }
        })
      );
    }

    // Questions
    quiz.questions.forEach((q: any, i: number) => {
      children.push(
        new Paragraph({
          text: `Question ${i + 1}`,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 150 }
        })
      );

      children.push(
        new Paragraph({
          text: q.question,
          spacing: { after: 200 }
        })
      );

      // Options for multiple choice
      if (q.options) {
        q.options.forEach((opt: any) => {
          children.push(
            new Paragraph({
              text: `${opt.label}) ${opt.text}`,
              spacing: { after: 100 },
              indent: { left: 720 }
            })
          );
        });
      }

      // Answer
      if (q.correctAnswer) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Answer: ${q.correctAnswer}`,
                bold: true,
                color: '059669'
              })
            ],
            spacing: { before: 150, after: 100 }
          })
        );
      }

      // Explanation
      if (q.explanation) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: 'Explanation: ',
                bold: true
              }),
              new TextRun({
                text: q.explanation,
                italics: true
              })
            ],
            spacing: { after: 200 }
          })
        );
      }
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: children
      }]
    });

    const blob = await Packer.toBlob(doc);
    const filename = `${item.title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.docx`;
    saveAs(blob, filename);
  };

  const downloadAssignment = async (item: HistoryItem) => {
    const assignment = item.data;
    if (!assignment) {
      throw new Error('Assignment data not found');
    }

    const children: any[] = [];

    // Title
    children.push(
      new Paragraph({
        text: item.title,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 }
      })
    );

    // Metadata
    const metadata = [];
    if (item.metadata?.subject) metadata.push(item.metadata.subject);
    if (item.metadata?.gradeLevel) metadata.push(item.metadata.gradeLevel);
    if (item.metadata?.difficulty) metadata.push(item.metadata.difficulty);
    
    if (metadata.length > 0) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: metadata.join(' | '),
              size: 24
            })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 600 }
        })
      );
    }

    // Overview
    if (assignment.overview) {
      children.push(
        new Paragraph({
          text: 'Overview',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        })
      );
      children.push(
        new Paragraph({
          text: assignment.overview,
          spacing: { after: 400 }
        })
      );
    }

    // Instructions
    if (assignment.instructions) {
      children.push(
        new Paragraph({
          text: 'Instructions',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        })
      );
      children.push(
        new Paragraph({
          text: assignment.instructions,
          spacing: { after: 400 }
        })
      );
    }

    // Questions
    if (assignment.questions && assignment.questions.length > 0) {
      children.push(
        new Paragraph({
          text: 'Questions',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        })
      );

      assignment.questions.forEach((q: any) => {
        children.push(
          new Paragraph({
            text: `${q.number}. ${q.question}`,
            spacing: { before: 200, after: 100 }
          })
        );
        if (q.points) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `(${q.points} points)`,
                  italics: true,
                  size: 20
                })
              ],
              spacing: { after: 200 }
            })
          );
        }
      });
    }

    // Grading Rubric
    if (assignment.gradingRubric) {
      children.push(
        new Paragraph({
          text: 'Grading Rubric',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        })
      );
      children.push(
        new Paragraph({
          text: assignment.gradingRubric,
          spacing: { after: 400 }
        })
      );
    }

    // Resources
    if (assignment.resources) {
      children.push(
        new Paragraph({
          text: 'Resources',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        })
      );
      children.push(
        new Paragraph({
          text: assignment.resources,
          spacing: { after: 400 }
        })
      );
    }

    // Tips
    if (assignment.tips) {
      children.push(
        new Paragraph({
          text: 'Tips for Success',
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 400, after: 200 }
        })
      );
      children.push(
        new Paragraph({
          text: assignment.tips,
          spacing: { after: 400 }
        })
      );
    }

    const doc = new Document({
      sections: [{
        properties: {},
        children: children
      }]
    });

    const blob = await Packer.toBlob(doc);
    const filename = `${item.title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.docx`;
    saveAs(blob, filename);
  };

  const downloadGrading = async (item: HistoryItem) => {
    const grading = item.data;
    if (!grading) {
      throw new Error('Grading data not found');
    }

    const content = `
AUTO-GRADING REPORT
===================

Assignment: ${item.title}
Date: ${new Date(item.createdAt).toLocaleString()}

OVERALL SCORE
=============
Score: ${grading.overallScore || grading.score || 0}/${grading.totalPoints || grading.total || 100}
Letter Grade: ${grading.letterGrade || grading.grade || 'N/A'}
Percentage: ${grading.percentage || 0}%

CRITERION BREAKDOWN
===================
Content Accuracy: ${grading.criterionScores?.contentAccuracy || grading.criteria?.contentAccuracy || 'N/A'}
Completeness: ${grading.criterionScores?.completeness || grading.criteria?.completeness || 'N/A'}
Clarity: ${grading.criterionScores?.clarity || grading.criteria?.clarity || 'N/A'}
Grammar: ${grading.criterionScores?.grammar || grading.criteria?.grammar || 'N/A'}

${grading.questionBreakdown && grading.questionBreakdown.length > 0 ? `
QUESTION-BY-QUESTION FEEDBACK
==============================
${grading.questionBreakdown.map((q: any) => `
Question ${q.number}: ${q.title || ''}
Score: ${q.score}/${q.maxScore}
Feedback: ${q.feedback}
`).join('\n')}
` : ''}

OVERALL FEEDBACK
================
${grading.overallFeedback || grading.feedback || 'No feedback available'}

STRENGTHS
=========
${grading.strengths && grading.strengths.length > 0 ? grading.strengths.map((s: string) => `• ${s}`).join('\n') : 'N/A'}

AREAS FOR IMPROVEMENT
=====================
${grading.improvements && grading.improvements.length > 0 ? grading.improvements.map((i: string) => `• ${i}`).join('\n') : 'N/A'}

========================================
Report generated by Smart Teach AI
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const filename = `grading_${item.title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.txt`;
    saveAs(blob, filename);
  };

  const downloadPlagiarism = async (item: HistoryItem) => {
    const result = item.data;
    if (!result) {
      throw new Error('Plagiarism data not found');
    }

    const content = `
PLAGIARISM & AI CONTENT DETECTION REPORT
=========================================

File: ${item.title}
Date: ${new Date(item.createdAt).toLocaleString()}

OVERALL ANALYSIS
================
Plagiarism Score: ${result.plagiarismScore || result.result?.plagiarismScore || 0}%
AI Content Score: ${result.aiScore || result.result?.aiScore || 0}%
Status: ${item.metadata?.status || 'N/A'}

PLAGIARISM ANALYSIS
===================
Confidence: ${result.plagiarismConfidence || result.result?.plagiarismConfidence || 0}%
Suspicious Sources Found: ${result.sources?.length || 0}
Details: ${result.plagiarismDetails || result.result?.plagiarismDetails || 'No details available'}

AI CONTENT ANALYSIS
===================
Confidence: ${result.aiConfidence || result.result?.aiConfidence || 0}%
Details: ${result.aiDetails || result.result?.aiDetails || 'No details available'}

${result.aiIndicators || result.result?.aiIndicators ? `
AI INDICATORS:
${Object.entries(result.aiIndicators || result.result?.aiIndicators || {})
  .map(([key, value]) => `• ${key.replace(/([A-Z])/g, ' $1').trim()}: ${value ? 'YES' : 'NO'}`)
  .join('\n')}
` : ''}

${result.sources && result.sources.length > 0 ? `
SUSPICIOUS CONTENT SEGMENTS
============================
${result.sources.map((source: any, index: number) => `
${index + 1}. ${source.url || 'Unknown source'}
   Text: "${source.text?.substring(0, 200) || 'N/A'}"
   Reason: ${source.reason || 'N/A'}
`).join('\n')}
` : 'No suspicious segments found'}

========================================
Report generated by Smart Teach AI
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const filename = `plagiarism_${item.title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.txt`;
    saveAs(blob, filename);
  };

  const downloadValidation = async (item: HistoryItem) => {
    const validation = item.data;
    if (!validation) {
      throw new Error('Validation data not found');
    }

    const content = `
TEACHER VALIDATION SYSTEM - REPORT
===================================

Material: ${item.title}
Date: ${new Date(item.createdAt).toLocaleString()}

OVERALL ASSESSMENT
==================
Overall Score: ${validation.overallScore || 0}/100
Quality Rating: ${validation.qualityRating || 'N/A'}

DETAILED SCORES
===============
Content Accuracy: ${validation.scores?.contentAccuracy || 0}/100
Pedagogical Approach: ${validation.scores?.pedagogy || 0}/100
Inclusivity & Diversity: ${validation.scores?.inclusivity || 0}/100
Student Engagement: ${validation.scores?.engagement || 0}/100
Assessment Quality: ${validation.scores?.assessment || 0}/100

STANDARDS ALIGNMENT
===================
Aligned with Standards: ${validation.standardsAlignment?.aligned ? 'YES' : 'NO'}
Alignment Score: ${validation.standardsAlignment?.alignmentScore || 0}/100
${validation.standardsAlignment?.alignedStandards?.length > 0 ? `
Aligned Standards:
${validation.standardsAlignment.alignedStandards.map((s: string) => `• ${s}`).join('\n')}
` : ''}
${validation.standardsAlignment?.missingStandards?.length > 0 ? `
Missing Standards:
${validation.standardsAlignment.missingStandards.map((s: string) => `• ${s}`).join('\n')}
` : ''}

KEY STRENGTHS
=============
${validation.strengths && validation.strengths.length > 0 ? validation.strengths.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n') : 'N/A'}

IMPROVEMENT OPPORTUNITIES
=========================
${validation.improvementOpportunities && validation.improvementOpportunities.length > 0 ? validation.improvementOpportunities.map((opp: any, i: number) => `
${i + 1}. Issue: ${opp.issue || opp}
   Suggestion: ${opp.suggestion || 'N/A'}
`).join('\n') : 'N/A'}

RECOMMENDATIONS
===============
${validation.recommendations && validation.recommendations.length > 0 ? validation.recommendations.map((r: string, i: number) => `${i + 1}. ${r}`).join('\n') : 'N/A'}

${validation.enhancedContent ? `
ENHANCED CONTENT SUGGESTIONS
============================
${validation.enhancedContent}
` : ''}

${validation.supplementaryActivities && validation.supplementaryActivities.length > 0 ? `
SUPPLEMENTARY ACTIVITIES
========================
${validation.supplementaryActivities.map((a: string, i: number) => `${i + 1}. ${a}`).join('\n')}
` : ''}

========================================
Report generated by Smart Teach AI
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const filename = `validation_${item.title.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.txt`;
    saveAs(blob, filename);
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredHistory.map((item, index) => {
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
                        onClick={() => downloadHistoryItem(item)}
                        className="p-2.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200"
                        title="Download content"
                      >
                        <Download size={18} />
                      </button>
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
          })}
        </div>
      )}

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
