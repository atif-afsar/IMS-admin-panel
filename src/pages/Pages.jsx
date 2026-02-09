import { useState, useEffect } from 'react';
import { getPageContent, savePageContent, getAllPages } from '../firebase/firestore';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

const Pages = () => {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [content, setContent] = useState({
    title: '',
    subtitle: '',
    body: '',
    metaDescription: '',
    metaKeywords: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [originalContent, setOriginalContent] = useState({});
  
  const { toasts, hideToast, success, error, info } = useToast();

  const availablePages = [
    { id: 'about', name: 'About Us', description: 'Main about page content', icon: '📄' },
    { id: 'principal-message', name: 'Principal Message', description: 'Message from the principal', icon: '💬' },
    { id: 'vision-mission', name: 'Vision & Mission', description: 'School vision and mission', icon: '🎯' },
    { id: 'infrastructure', name: 'Infrastructure', description: 'School infrastructure details', icon: '🏫' }
  ];

  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = async () => {
    try {
      setLoading(true);
      const pagesData = await getAllPages();
      setPages(pagesData);
    } catch (err) {
      console.error('Error loading pages:', err);
      error('Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  const handlePageSelect = async (pageId) => {
    // Check for unsaved changes
    if (hasChanges) {
      const confirmLeave = window.confirm('You have unsaved changes. Do you want to discard them?');
      if (!confirmLeave) return;
    }

    try {
      setLoading(true);
      setSelectedPage(pageId);
      const pageData = await getPageContent(pageId);
      
      const pageContent = pageData ? {
        title: pageData.title || '',
        subtitle: pageData.subtitle || '',
        body: pageData.body || '',
        metaDescription: pageData.metaDescription || '',
        metaKeywords: pageData.metaKeywords || ''
      } : {
        title: '',
        subtitle: '',
        body: '',
        metaDescription: '',
        metaKeywords: ''
      };

      setContent(pageContent);
      setOriginalContent(pageContent);
      setHasChanges(false);
      
      if (!pageData) {
        info('This page is empty. Start adding content!');
      }
    } catch (err) {
      console.error('Error loading page content:', err);
      error('Failed to load page content');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedPage) {
      error('Please select a page first');
      return;
    }

    if (!content.title.trim()) {
      error('Title is required');
      return;
    }

    try {
      setSaving(true);
      const updatedContent = {
        ...content,
        updatedAt: new Date().toISOString()
      };
      
      await savePageContent(selectedPage, updatedContent);
      
      // Update original content to match saved content
      setOriginalContent(content);
      setHasChanges(false);
      
      // Show success message with page name
      const pageName = availablePages.find(p => p.id === selectedPage)?.name;
      success(`"${pageName}" saved successfully! Changes are now live on your website.`);
      
      // Reload pages to update status
      loadPages();
    } catch (err) {
      console.error('Error saving page:', err);
      error('Failed to save page content. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setContent(prev => {
      const newContent = { ...prev, [field]: value };
      // Check if content has changed from original
      const changed = JSON.stringify(newContent) !== JSON.stringify(originalContent);
      setHasChanges(changed);
      return newContent;
    });
  };

  const handleDiscard = () => {
    if (hasChanges) {
      const confirmDiscard = window.confirm('Are you sure you want to discard all changes?');
      if (confirmDiscard) {
        setContent(originalContent);
        setHasChanges(false);
        info('Changes discarded');
      }
    }
  };

  const getCharacterCount = (text) => {
    return text ? text.length : 0;
  };

  const getWordCount = (text) => {
    return text ? text.trim().split(/\s+/).filter(word => word.length > 0).length : 0;
  };

  return (
    <div className="space-y-6">
      {/* Toasts */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => hideToast(toast.id)}
          duration={toast.duration}
        />
      ))}

      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Pages Management</h2>
            <p className="text-gray-600 mt-2">Edit static page content for your website</p>
          </div>
          {hasChanges && (
            <div className="flex items-center space-x-2 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2">
              <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-sm font-medium text-yellow-800">Unsaved Changes</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Page Selection Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow sticky top-6">
            <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
              <h3 className="font-semibold text-gray-800 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Select Page
              </h3>
              <p className="text-xs text-gray-500 mt-1">Click to edit page content</p>
            </div>
            <div className="p-2 max-h-[600px] overflow-y-auto">
              {availablePages.map((page) => {
                const pageData = pages.find(p => p.id === page.id);
                const isPublished = !!pageData;
                const isSelected = selectedPage === page.id;
                
                return (
                  <button
                    key={page.id}
                    onClick={() => handlePageSelect(page.id)}
                    className={`w-full text-left p-4 rounded-lg mb-2 transition-all ${
                      isSelected
                        ? 'bg-blue-50 border-2 border-blue-500 shadow-md'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-2xl">{page.icon}</span>
                          <h4 className="font-medium text-gray-900">{page.name}</h4>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{page.description}</p>
                        {isPublished && pageData.updatedAt && (
                          <p className="text-xs text-gray-400 mt-2 flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {new Date(pageData.updatedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="ml-2">
                        {isPublished ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            Draft
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content Editor */}
        <div className="lg:col-span-2">
          {selectedPage ? (
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                      <span className="text-2xl mr-2">
                        {availablePages.find(p => p.id === selectedPage)?.icon}
                      </span>
                      Edit: {availablePages.find(p => p.id === selectedPage)?.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {availablePages.find(p => p.id === selectedPage)?.description}
                    </p>
                  </div>
                  {hasChanges && (
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-yellow-700 font-medium">Editing...</span>
                    </div>
                  )}
                </div>
              </div>
              
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="text-gray-600 mt-4">Loading content...</p>
                </div>
              ) : (
                <div className="p-6 space-y-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={content.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter page title"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {getCharacterCount(content.title)} characters
                    </p>
                  </div>

                  {/* Subtitle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={content.subtitle}
                      onChange={(e) => handleInputChange('subtitle', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Enter page subtitle"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {getCharacterCount(content.subtitle)} characters
                    </p>
                  </div>

                  {/* Body Content */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Content
                    </label>
                    <textarea
                      value={content.body}
                      onChange={(e) => handleInputChange('body', e.target.value)}
                      rows={12}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm transition-all"
                      placeholder="Enter page content (supports HTML)"
                    />
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-xs text-gray-500">
                        You can use HTML tags for formatting
                      </p>
                      <p className="text-xs text-gray-500">
                        {getWordCount(content.body)} words · {getCharacterCount(content.body)} characters
                      </p>
                    </div>
                  </div>

                  {/* SEO Section */}
                  <div className="border-t pt-6">
                    <div className="flex items-center mb-4">
                      <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <h4 className="text-lg font-semibold text-gray-800">SEO Settings</h4>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Meta Description
                        </label>
                        <textarea
                          value={content.metaDescription}
                          onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                          rows={3}
                          maxLength={160}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Brief description for search engines (150-160 characters recommended)"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {getCharacterCount(content.metaDescription)}/160 characters
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Meta Keywords
                        </label>
                        <input
                          type="text"
                          value={content.metaKeywords}
                          onChange={(e) => handleInputChange('metaKeywords', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="keyword1, keyword2, keyword3"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Separate keywords with commas
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-between items-center pt-6 border-t sticky bottom-0 bg-white">
                    <button
                      onClick={handleDiscard}
                      disabled={!hasChanges}
                      className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span>Discard Changes</span>
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving || !hasChanges}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {saving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Save & Publish</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Page Selected</h3>
              <p className="text-gray-500 mb-4">Select a page from the sidebar to start editing</p>
              <div className="inline-flex items-center text-sm text-blue-600">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Choose a page from the left
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Pages;
